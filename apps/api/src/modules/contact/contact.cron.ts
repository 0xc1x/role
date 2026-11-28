import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { safeErrorFields } from '@0xc1x/role-commons';

import { ContactService } from './contact.service';

/**
 * El correo de un lead se reintenta en `email_sends`; este job cierra el círculo
 * actualizando el `delivery_status` que ve el inbox. Sin él, un lead entregado
 * seguía marcado como PENDIENTE para siempre.
 */
@Injectable()
export class ContactCron {
  private readonly logger = new Logger(ContactCron.name);
  private running = false;

  constructor(private readonly service: ContactService) {}

  @Cron(CronExpression.EVERY_5_MINUTES)
  async syncDeliveryStatuses(): Promise<void> {
    if (this.running) {
      this.logger.debug({ event: 'contact_delivery_sync_overlap_skipped' });
      return;
    }
    this.running = true;
    try {
      await this.service.syncDeliveryStatuses();
    } catch (err) {
      this.logger.error({
        event: 'contact_delivery_sync_failed',
        ...safeErrorFields(err),
      });
    } finally {
      this.running = false;
    }
  }
}
