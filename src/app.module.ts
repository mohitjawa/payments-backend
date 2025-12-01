import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';

import { AuthModule } from './auth/auth.module';
import { CustomersModule } from './customers/customers.module';
import { OrdersModule } from './orders/orders.module';
import { PaymentsModule } from './payments/payments.module';
import { WebhooksModule } from './webhooks/webhooks.module';
import { TransactionsModule } from './transactions/transactions.module';
import { UsersModule } from './users/users.module';
import { APP_GUARD } from '@nestjs/core';
import { User } from './users/user.entity';
import { Customer } from './customers/customer.entity';
import { Order } from './orders/order.entity';
import { Payment } from './payments/payment.entity';
import { WebhookLog } from './webhooks/webhook-log.entity';
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

ThrottlerModule.forRoot({
  throttlers: [{
    ttl: 60000, // Time to live in milliseconds (10 seconds)
    limit: 10,    // Maximum number of requests within TTL
  }]
}),

    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('DB_HOST'),
        port: Number(config.get<string>('DB_PORT')),
        username: config.get<string>('DB_USER'),
        password: config.get<string>('DB_PASSWORD'),
        database: config.get<string>('DB_NAME'),
        entities: [User, Customer, Order, Payment, WebhookLog],
        synchronize: true,
        logging: false,
      }),
    }),

    UsersModule,
    AuthModule,
    CustomersModule,
    OrdersModule,
    PaymentsModule,
    WebhooksModule,
    TransactionsModule,
  ],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}