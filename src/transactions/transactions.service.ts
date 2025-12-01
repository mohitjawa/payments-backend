import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from '../orders/order.entity';
import { Customer } from '../customers/customer.entity';

@Injectable()
export class TransactionsService {
  constructor(
    @InjectRepository(Order)
    private readonly ordersRepository: Repository<Order>,
    @InjectRepository(Customer)
    private readonly customersRepository: Repository<Customer>,
  ) {}

  async getCustomerTransactions(customerId: number) {
    const customer = await this.customersRepository.findOne({ where: { id: customerId } });
    if (!customer) {
      throw new NotFoundException('Customer not found');
    }

    const orders = await this.ordersRepository.find({
      where: { customer: { id: customerId } },
      relations: ['payments'],
      order: { createdAt: 'DESC' },
    });

    return {
      customer: {
        id: customer.id,
        name: customer.name,
        email: customer.email,
      },
      orders: orders.map((order) => ({
        id: order.id,
        amount: Number(order.amount),
        currency: order.currency,
        status: order.status,
        createdAt: order.createdAt,
        payments: (order.payments || []).map((payment) => ({
          id: payment.id,
          amount: Number(payment.amount),
          status: payment.status,
          transactionId: payment.transactionId,
          createdAt: payment.createdAt,
        })),
      })),
    };
  }
}
