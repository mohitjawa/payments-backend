import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HttpModule } from '@nestjs/axios';
import { WebhookLog } from './webhook-log.entity';
import { WebhooksService } from './webhooks.service';

@Module({
  imports: [TypeOrmModule.forFeature([WebhookLog]), HttpModule],
  providers: [WebhooksService],
  exports: [WebhooksService],
})
export class WebhooksModule {}
