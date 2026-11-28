import { createPrivateKey } from 'node:crypto';
import {
  Injectable,
  Logger,
  OnModuleInit,
  OnModuleDestroy,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { safeErrorFields } from '@0xc1x/role-commons';
import { parseRedisUrl } from '../../common/utils/redis';
import type { Env } from '../../config/env.schema';
import { NotificationsRepository } from './notifications.repository';

export type PushPayload = {
  title: string;
  body: string;
  data?: Record<string, string>;
};

export type EnqueuePushJob = {
  userIds: string[];
  payload: PushPayload;
  prefFlag?: string;
};

/** Resultado de un envío con reporte (rutas admin). */
export type PushSendReport = {
  /** Usuarios a los que se intentó entregar (tras filtros de preferencias). */
  targeted: number;
  /** Entregas por dispositivo exitosas. */
  sent: number;
  /** Entregas por dispositivo fallidas (token desactivado). */
  failed: number;
};

@Injectable()
export class NotificationsService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(NotificationsService.name);
  private fcmAccessToken: string | null = null;
  private fcmTokenExpiry = 0;
  private queue: import('bullmq').Queue | null = null;
  private worker: import('bullmq').Worker | null = null;

  constructor(
    private readonly repo: NotificationsRepository,
    private readonly config: ConfigService<Env, true>,
  ) {}

  async onModuleInit(): Promise<void> {
    const redisUrl = this.config.get('REDIS_URL', { infer: true });
    if (!redisUrl) {
      this.logger.log(
        'REDIS_URL not set — notifications run in direct mode (no queue)',
      );
      return;
    }
    try {
      const { Queue, Worker } = await import('bullmq');
      const connection = this.parseRedisUrl(redisUrl);
      this.queue = new Queue('notifications', {
        connection: connection as never,
      });
      this.worker = new Worker(
        'notifications',
        async (job: import('bullmq').Job<EnqueuePushJob>) => {
          if (job.name === 'send-push') await this.processSend(job.data);
        },
        { connection: connection as never, concurrency: 5 },
      );
      this.worker.on('failed', (job, err) =>
        this.logger.warn({
          event: 'notification_queue_job_failed',
          jobName: job?.name ?? 'unknown',
          ...safeErrorFields(err),
        }),
      );
      this.logger.log('BullMQ notifications queue ready');
    } catch (err) {
      this.logger.warn({
        event: 'notification_queue_init_failed',
        fallback: 'direct',
        ...safeErrorFields(err),
      });
    }
  }

  async onModuleDestroy(): Promise<void> {
    await this.worker?.close();
    await this.queue?.close();
  }

  async send(
    userIds: string[],
    payload: PushPayload,
    opts?: { prefFlag?: string },
  ): Promise<void> {
    if (userIds.length === 0) return;
    const job: EnqueuePushJob = { userIds, payload, prefFlag: opts?.prefFlag };
    if (this.queue) {
      await this.queue.add('send-push', job, {
        attempts: 3,
        backoff: { type: 'exponential', delay: 5000 },
        removeOnComplete: 1000,
        removeOnFail: 500,
      });
    } else {
      // Sin Redis no hay reintentos: envío directo; con Redis, BullMQ reintenta
      await this.processSend(job);
    }
  }

  async processSend(job: EnqueuePushJob): Promise<void> {
    const userIds = await this.resolveAllowedRecipients(
      job.userIds,
      job.prefFlag,
    );
    if (userIds.length === 0) return;

    const targets = await this.repo.findActiveTokens(userIds);
    if (targets.length === 0) return;

    const payload = this.enrichPayload(job.payload);

    await Promise.allSettled(
      targets.map(async (t) => {
        try {
          const ok = await this.sendToToken(t, payload);
          if (!ok) await this.repo.deactivateToken(t.token);
        } catch (err) {
          this.logger.warn({
            event: 'push_delivery_failed',
            platform: t.platform,
            ...safeErrorFields(err),
          });
        }
      }),
    );
  }

  /**
   * Envío con reporte para rutas admin: mismo pipeline de processSend
   * (preferencias → push_enabled → quiet hours → tokens activos) pero
   * contando resultados por dispositivo. `render` permite personalizar el
   * payload por usuario (p. ej. `{{nombre}}`); `skipFilters` entrega sin
   * pasar por preferencias ni quiet hours (envíos de prueba).
   */
  async sendWithReport(
    userIds: string[],
    payload: PushPayload,
    opts?: {
      prefFlag?: string;
      render?: (userId: string) => PushPayload;
      skipFilters?: boolean;
    },
  ): Promise<PushSendReport> {
    if (userIds.length === 0) return { targeted: 0, sent: 0, failed: 0 };
    const allowed = opts?.skipFilters
      ? userIds
      : await this.resolveAllowedRecipients(userIds, opts?.prefFlag);
    if (allowed.length === 0) return { targeted: 0, sent: 0, failed: 0 };

    const targets = await this.repo.findActiveTokens(allowed);
    const targeted = allowed.length;
    if (targets.length === 0) return { targeted, sent: 0, failed: 0 };

    let sent = 0;
    let failed = 0;
    await Promise.allSettled(
      targets.map(async (t) => {
        const base = opts?.render ? opts.render(t.user_id) : payload;
        try {
          const ok = await this.sendToToken(t, this.enrichPayload(base));
          if (ok) {
            sent += 1;
          } else {
            failed += 1;
            await this.repo.deactivateToken(t.token);
          }
        } catch (err) {
          failed += 1;
          this.logger.warn({
            event: 'push_delivery_failed',
            platform: t.platform,
            ...safeErrorFields(err),
          });
        }
      }),
    );
    return { targeted, sent, failed };
  }

  /** Filtra userIds por prefFlag, push_enabled y quiet hours. */
  private async resolveAllowedRecipients(
    userIds: string[],
    prefFlag?: string,
  ): Promise<string[]> {
    let allowed = userIds;
    if (prefFlag) {
      allowed = await this.repo.filterByConsumerPrefs(
        allowed,
        prefFlag as never,
      );
      if (allowed.length === 0) return [];
    }
    const pushAllowed = await this.repo.filterByConsumerPrefs(
      allowed,
      'push_enabled',
    );
    if (pushAllowed.length === 0) return [];
    return this.repo.filterNotInQuietHours(pushAllowed);
  }

  /**
   * Entrega a usuarios concretos con resultado POR USUARIO (campañas push):
   * aplica push_enabled + tokens activos, sin quiet hours (una campaña
   * programada ya venció su ventana de programación). Usuarios sin tokens
   * activos no aparecen en el mapa — el llamador los cuenta como fallidos.
   */
  async deliverToUsers(
    userIds: string[],
    payload: PushPayload,
    render?: (userId: string) => PushPayload,
  ): Promise<Map<string, { sent: number; failed: number }>> {
    const result = new Map<string, { sent: number; failed: number }>();
    if (userIds.length === 0) return result;
    const allowed = await this.repo.filterByConsumerPrefs(
      userIds,
      'push_enabled',
    );
    if (allowed.length === 0) return result;
    const targets = await this.repo.findActiveTokens(allowed);
    await Promise.allSettled(
      targets.map(async (t) => {
        const base = render ? render(t.user_id) : payload;
        const r = result.get(t.user_id) ?? { sent: 0, failed: 0 };
        try {
          const ok = await this.sendToToken(t, this.enrichPayload(base));
          if (ok) {
            r.sent += 1;
          } else {
            r.failed += 1;
            await this.repo.deactivateToken(t.token);
          }
        } catch (err) {
          r.failed += 1;
          this.logger.warn({
            event: 'push_delivery_failed',
            platform: t.platform,
            ...safeErrorFields(err),
          });
        }
        result.set(t.user_id, r);
      }),
    );
    return result;
  }

  /** Completa link/icon/badge/tag/image absolutos a partir de CORS_ORIGINS. */
  private enrichPayload(payload: PushPayload): PushPayload {
    const corsOrigins = this.config.get('CORS_ORIGINS', { infer: true });
    const first = corsOrigins.split(',')[0]?.trim() ?? '';
    // `*` es wildcard de CORS, no una base de URL: deja las rutas relativas
    // intactas (el SW de push las resuelve contra su origen).
    const base = !first || first === '*' ? '' : first;
    const abs = (v?: string) =>
      v ? (v.startsWith('http') ? v : `${base}${v}`) : '';
    const link = abs(payload.data?.link);
    const icon = abs(payload.data?.icon) || `${base}/icons/Icon-192.png`;
    const badge = abs(payload.data?.badge) || `${base}/icons/Icon-72.png`;
    const image = abs(payload.data?.image);
    const tag = payload.data?.tag ?? payload.data?.type ?? 'role';

    return {
      ...payload,
      data: {
        ...payload.data,
        link,
        icon,
        badge,
        tag,
        ...(image ? { image } : {}),
      },
    };
  }

  private sendToToken(
    target: { token: string; platform: string },
    payload: PushPayload,
  ): Promise<boolean> {
    if (target.platform === 'web') return this.sendFcm(target.token, payload);
    return this.sendExpo(target.token, payload);
  }

  private async sendFcm(token: string, payload: PushPayload): Promise<boolean> {
    const saJson = this.config.get('FCM_SERVICE_ACCOUNT', { infer: true });
    const projectId =
      this.config.get('FCM_PROJECT_ID', { infer: true }) ||
      this.extractProjectId(saJson);
    if (!saJson || !projectId) {
      // Un envío sin credenciales es un FALLO, no un éxito simulado: el
      // reporte admin no puede contar como "sent" un push que nunca salió.
      // Se lanza (no se devuelve false) para que `sendWithReport` lo contabilice
      // en `failed` SIN desactivar el token: es configuración, no un token
      // muerto. Dev y tests pueden estar sin FCM sin perder dispositivos.
      this.logger.warn({ event: 'push_fcm_not_configured' });
      throw new Error('FCM_SERVICE_ACCOUNT is not configured');
    }
    // Credenciales inválidas = error de configuración: se propaga para que el
    // reporte admin lo cuente como fallo real (no "sent" ni deactivate).
    const accessToken = await this.getFcmAccessToken(saJson);
    try {
      const d = payload.data ?? {};
      const webpushNotif: Record<string, unknown> = {
        title: payload.title,
        body: payload.body,
        icon:
          d.icon ??
          `${this.config.get('CORS_ORIGINS', { infer: true }).split(',')[0]?.trim()}/icons/Icon-192.png`,
        badge:
          d.badge ??
          `${this.config.get('CORS_ORIGINS', { infer: true }).split(',')[0]?.trim()}/icons/Icon-72.png`,
        tag: d.tag ?? d.type ?? 'role',
        renotify: false,
      };
      if (d.image) webpushNotif.image = d.image;
      const res = await fetch(
        `https://fcm.googleapis.com/v1/projects/${projectId}/messages:send`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            message: {
              token,
              notification: { title: payload.title, body: payload.body },
              data: payload.data,
              webpush: {
                notification: webpushNotif,
                fcm_options: { link: d.link },
              },
            },
          }),
        },
      );
      if (res.ok) return true;
      const body = await res.text();
      if (
        body.includes('UNREGISTERED') ||
        body.includes('NOT_FOUND') ||
        res.status === 404
      ) {
        // Token muerto del lado FCM (suscripción web vencida, app desinstalada):
        // se desactiva para no reintentarlo; el cliente debe renovarlo.
        this.logger.debug({
          event: 'push_token_deactivated',
          platform: 'web',
          reasonCode: 'UNREGISTERED',
        });
        return false;
      }
      this.logger.warn({
        event: 'fcm_send_failed',
        statusCode: res.status,
        platform: 'web',
      });
      return true;
    } catch (err) {
      this.logger.warn({
        event: 'fcm_request_failed',
        platform: 'web',
        ...safeErrorFields(err),
      });
      return true;
    }
  }

  private async sendExpo(
    token: string,
    payload: PushPayload,
  ): Promise<boolean> {
    const accessToken = this.config.get('EXPO_ACCESS_TOKEN', { infer: true });
    try {
      const res = await fetch('https://exp.host/--/api/v2/push/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
        body: JSON.stringify({
          to: token,
          title: payload.title,
          body: payload.body,
          data: payload.data,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        errors?: Array<{ code: string }>;
        data?: { status?: string; details?: { error?: string } };
      };
      const errCode = json.errors?.[0]?.code ?? json.data?.details?.error ?? '';
      if (errCode === 'DeviceNotRegistered') return false;
      return true;
    } catch (err) {
      this.logger.warn({
        event: 'push_provider_request_failed',
        platform: 'native',
        ...safeErrorFields(err),
      });
      return true;
    }
  }

  private extractProjectId(saJson: string): string {
    try {
      return (JSON.parse(saJson) as { project_id?: string }).project_id ?? '';
    } catch {
      return '';
    }
  }

  private async getFcmAccessToken(saJson: string): Promise<string> {
    if (this.fcmAccessToken && Date.now() < this.fcmTokenExpiry)
      return this.fcmAccessToken;
    const { JWT } = await import('google-auth-library');
    let creds: { client_email: string; private_key: string };
    try {
      creds = JSON.parse(saJson) as {
        client_email: string;
        private_key: string;
      };
      // La firma del JWT falla con el críptico "DECODER routines::unsupported"
      // cuando la private_key llegó truncada al pegarla en .env; validar el PEM
      // aquí produce un mensaje accionable.
      createPrivateKey(creds.private_key);
    } catch {
      throw new Error(
        'FCM_SERVICE_ACCOUNT malformado: el JSON o su private_key no se copiaron completos — regenera el JSON en Firebase Console y pégalo en una sola línea',
      );
    }
    const client = new JWT({
      email: creds.client_email,
      key: creds.private_key,
      scopes: ['https://www.googleapis.com/auth/firebase.messaging'],
    });
    const tokens = await client.authorize();
    this.fcmAccessToken = tokens.access_token ?? null;
    this.fcmTokenExpiry = Date.now() + 50 * 60 * 1000;
    if (!this.fcmAccessToken) throw new Error('No FCM access token');
    return this.fcmAccessToken;
  }

  private parseRedisUrl(url: string): import('ioredis').RedisOptions {
    return parseRedisUrl(url);
  }
}
