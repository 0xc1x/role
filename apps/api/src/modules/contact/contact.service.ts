import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';
import type { CreateContactDto } from '@0xc1x/role-commons';
import { safeErrorFields, safeErrorSummary } from '@0xc1x/role-commons';
import type { Env } from '../../config/env.schema';
import { AppConfigRepository } from '../app-config/app-config.repository';
import {
  readConfigEmail,
  resolveOutboundFrom,
} from '../app-config/outbound-addresses';
import { EmailMarketingRepository } from '../email-marketing/email-marketing.repository';
import { RendererService } from '../email-marketing/renderer.service';
import { AppStoreRepository } from '../store/app-store.repository';

const OTHER_CITY = 'Otra';
const FALLBACK_CITIES = ['Quito', 'Guayaquil', 'Cuenca', 'Manta'];

@Injectable()
export class ContactService {
  private readonly logger = new Logger(ContactService.name);
  private readonly resend: Resend | null;

  constructor(
    private readonly appConfigRepo: AppConfigRepository,
    private readonly emailRepo: EmailMarketingRepository,
    private readonly renderer: RendererService,
    private readonly storeRepo: AppStoreRepository,
    private readonly config: ConfigService<Env, true>,
  ) {
    const apiKey = this.config.get('RESEND_API_KEY', { infer: true });
    this.resend = apiKey ? new Resend(apiKey) : null;
  }

  async handle(dto: CreateContactDto, ip?: string) {
    // 1. validar ciudad contra app_config.contact.cities
    const cities = await this.resolveCities();
    const isOtherCity = dto.city === OTHER_CITY;
    if (!isOtherCity && !cities.includes(dto.city)) {
      throw new BadRequestException(
        `Ciudad no habilitada. Opciones: ${cities.join(', ')}`,
      );
    }
    const effectiveCity = isOtherCity ? dto.city_other!.trim() : dto.city;

    // 2. resolver destinos y remitente desde app_config
    const to = await this.resolveTo(dto.role);
    const from = await resolveOutboundFrom(this.appConfigRepo, this.config);

    // 3. insertar en app_store con PENDIENTE
    const entry = await this.storeRepo.insert({
      namespace: 'contact',
      value: {
        name: dto.name ?? '',
        email: dto.email,
        role: dto.role,
        city: effectiveCity,
        city_raw: dto.city,
        city_other: dto.city_other?.trim() ?? null,
        message: dto.message ?? null,
        at: new Date().toISOString(),
        ip: ip ?? null,
        to,
        from,
      },
      delivery_status: 'PENDIENTE',
    });

    // 4. renderizar plantilla marketing (o fallback inline si no existe)
    const rendered = await this.renderContactEmail({
      nombre: dto.name?.trim() || '',
      email: dto.email,
      ciudad: effectiveCity,
      rol: dto.role,
    });

    // 5. enviar email — no bloqueante: si Resend falla (ej. role.ec no verificado) se encola y el contacto queda PENDIENTE para reintento
    try {
      await this.deliver(to, rendered.subject, rendered.html, dto.email, from);
      await this.storeRepo.updateDeliveryStatus(entry.id, 'PROCESADO');
    } catch (err) {
      const errorSummary = safeErrorSummary(err);
      this.logger.warn({
        event: 'contact_delivery_failed',
        queued: true,
        ...safeErrorFields(err),
      });
      // Encolar en email_sends robusto (type/source + template_id) para reintento — BD fuente de verdad
      try {
        const tmpl = await this.findContactTemplate();
        if (tmpl) {
          const now = new Date();
          await this.emailRepo.insertSends([
            {
              type: 'transactional' as const,
              source_type: 'contact',
              source_id: entry.id,
              template_id: tmpl.id,
              email: to,
              status: 'pending' as const,
              scheduled_at: now,
              queued_at: now,
              attempts: 0,
              max_attempts: 5,
              error_message: errorSummary,
              variables_used: {
                nombre: dto.name,
                email: dto.email,
                rol: dto.role,
                ciudad: effectiveCity,
              },
            },
          ]);
        }
      } catch (enqueueErr) {
        this.logger.warn({
          event: 'contact_retry_enqueue_failed',
          ...safeErrorFields(enqueueErr),
        });
      }
      await this.storeRepo.updateDeliveryStatus(entry.id, 'PENDIENTE', {
        error: errorSummary,
      });
      // No throw — el lead no se pierde aunque el correo falle
    }

    return { ok: true as const, id: entry.id };
  }

  /**
   * Reconcilia `app_store.delivery_status` con el resultado REAL del correo.
   *
   * `PENDIENTE` se escribe al recibir el lead y nunca se limpia cuando el
   * reintento encolado en `email_sends` termina: el inbox seguía diciendo
   * "pendiente" aunque el mensaje hubiera salido (o agotado los 5 intentos).
   * Consultar por `source_id` es la única forma de saberlo sin convertir el
   * estado en un recibo falso.
   */
  async syncDeliveryStatuses(): Promise<{
    pending: number;
    processed: number;
    errored: number;
  }> {
    const { rows } = await this.storeRepo.list({
      namespace: 'contact',
      delivery_status: 'PENDIENTE',
      page: 1,
      limit: 100,
    });
    const sends = await this.emailRepo.findSendsBySourceIds(
      'contact',
      rows.map((row) => row.id),
    );
    const latest = new Map<string, (typeof sends)[number]>();
    for (const send of sends) {
      if (send.source_id && !latest.has(send.source_id)) {
        latest.set(send.source_id, send);
      }
    }

    let processed = 0;
    let errored = 0;
    for (const lead of rows) {
      const send = latest.get(lead.id);
      if (!send) continue;
      if (send.status === 'sent' || send.status === 'delivered') {
        await this.storeRepo.updateDeliveryStatus(lead.id, 'PROCESADO');
        processed += 1;
      } else if (
        send.status === 'failed' &&
        send.attempts >= send.max_attempts
      ) {
        await this.storeRepo.updateDeliveryStatus(lead.id, 'ERROR', {
          error: send.error_message ?? 'retry attempts exhausted',
        });
        errored += 1;
      }
      // pending/queued/processing siguen PENDIENTE: el cron de campañas
      // todavía puede entregarlos.
    }
    this.logger.log({
      event: 'contact_delivery_status_synced',
      pending: rows.length,
      processed,
      errored,
    });
    return { pending: rows.length, processed, errored };
  }

  private async resolveCities(): Promise<string[]> {
    const row = await this.appConfigRepo.findByKey('contact.cities');
    if (
      row?.value &&
      Array.isArray(row.value) &&
      row.value.every((v) => typeof v === 'string')
    ) {
      return row.value.filter((city) => city !== OTHER_CITY);
    }
    return FALLBACK_CITIES;
  }

  private async resolveTo(role: string): Promise<string> {
    const key =
      role === 'negocio' ? 'contact.negocios_email' : 'contact.hola_email';
    const configured = await readConfigEmail(this.appConfigRepo, key);
    if (configured) return configured;
    // fallback por rol
    return role === 'negocio' ? 'negocios@role.ec' : 'hola@role.ec';
  }

  private async renderContactEmail(
    vars: Record<string, string | undefined>,
  ): Promise<{ subject: string; html: string }> {
    const safeVars = {
      nombre: vars.nombre ?? '',
      email: vars.email ?? '',
      ciudad: vars.ciudad ?? '',
      rol: vars.rol ?? '',
    };
    const template = await this.findContactTemplate();
    if (!template) {
      // fallback inline si no hay plantilla seed
      return {
        subject: `Nuevo contacto Rolé — ${safeVars.rol} — ${safeVars.ciudad}`,
        html: `<div style="font-family:sans-serif;color:#12241a;line-height:1.6"><h2>Nuevo lead desde la landing</h2><ul><li><b>Nombre:</b> ${this.escape(safeVars.nombre) || '—'}</li><li><b>Email:</b> ${this.escape(safeVars.email)}</li><li><b>Rol:</b> ${this.escape(safeVars.rol)}</li><li><b>Ciudad:</b> ${this.escape(safeVars.ciudad)}</li></ul><p>Responder a ${this.escape(safeVars.email)}.</p></div>`,
      };
    }

    const [header, footer] = await Promise.all([
      template.header_id
        ? this.emailRepo.findComponentById(template.header_id)
        : Promise.resolve(null),
      template.footer_id
        ? this.emailRepo.findComponentById(template.footer_id)
        : Promise.resolve(null),
    ]);

    const subject = this.renderer.renderVariables(template.subject, safeVars);
    const html = this.renderer.assemble({
      headerHtml: header?.html_content ?? null,
      bodyHtml: template.body_html,
      footerHtml: footer?.html_content ?? null,
      vars: safeVars,
    });
    return { subject, html };
  }

  private async findContactTemplate() {
    // buscar por nombre (seed: contacto-notificacion)
    const { rows } = await this.emailRepo.listTemplates({
      page: 1,
      limit: 10,
      search: 'contacto-notificacion',
    });
    const found = (rows as unknown as { name: string }[]).find(
      (r) => r.name === 'contacto-notificacion',
    );
    if (found) {
      const id = (found as unknown as { id: string }).id;
      return this.emailRepo.findTemplateById(id);
    }
    return null;
  }

  private async deliver(
    to: string,
    subject: string,
    html: string,
    replyTo: string,
    from: string,
  ): Promise<string | null> {
    if (!this.resend) {
      this.logger.debug({ event: 'contact_delivery_mocked' });
      return `dev_${Date.now()}`;
    }
    const { data, error } = await this.resend.emails.send({
      from,
      to,
      replyTo,
      subject,
      html,
    });
    if (error) throw new Error(error.message);
    return data?.id ?? null;
  }

  private escape(v: string): string {
    return v
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
}
