import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { WebhookLog } from './webhook-log.entity';
import { Payment, PaymentStatus } from '../payments/payment.entity';

@Injectable()
export class WebhooksService {
  private readonly logger = new Logger(WebhooksService.name);

  constructor(
    @InjectRepository(WebhookLog)
    private readonly webhookLogsRepository: Repository<WebhookLog>,
    private readonly configService: ConfigService,
    private readonly httpService: HttpService,
  ) {}

  async sendPaymentWebhook(payment: Payment): Promise<void> {
    const webhookUrl = this.configService.get<string>('WEBHOOK_TARGET_URL');

    const event =
      payment.status === PaymentStatus.PAID ? 'payment_success' : 'payment_failed';

    const payload = {
      event,
      data: {
        payment_id: payment.id,
        order_id: payment.order.id,
        amount: Number(payment.amount),
        status: payment.status,
      },
    };

    const log = this.webhookLogsRepository.create({
      url: webhookUrl || '',
      event,
      payload,
      attempts: 0,
      lastError: null,
      delivered: false,
    });
    await this.webhookLogsRepository.save(log);

    if (!webhookUrl) {
      this.logger.warn('WEBHOOK_TARGET_URL not configured; skipping delivery');
      log.lastError = 'WEBHOOK_TARGET_URL not configured';
      await this.webhookLogsRepository.save(log);
      return;
    }

    for (let attempt = 1; attempt <= 3 && !log.delivered; attempt++) {
      try {
        log.attempts = attempt;
        await firstValueFrom(this.httpService.post(webhookUrl, payload));
        log.delivered = true;
        log.lastError = null;
      } catch (error: any) {
        const message =
          error?.response?.data?.message || error?.message || 'Unknown webhook error';
        log.lastError = message;
        this.logger.error(`Webhook attempt ${attempt} failed: ${message}`);
      }

      await this.webhookLogsRepository.save(log);
    }
  }
}
