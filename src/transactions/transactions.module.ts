import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TransactionsService } from './transactions.service';
import { TransactionsController } from './transactions.controller';
import { Order } from '../orders/order.entity';
import { Customer } from '../customers/customer.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Order, Customer])],
  providers: [TransactionsService],
  controllers: [TransactionsController],
})
export class TransactionsModule {}
