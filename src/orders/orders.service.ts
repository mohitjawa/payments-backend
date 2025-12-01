import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order, OrderStatus } from './order.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { Customer } from '../customers/customer.entity';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly ordersRepository: Repository<Order>,
    @InjectRepository(Customer)
    private readonly customersRepository: Repository<Customer>,
  ) {}

  async create(dto: CreateOrderDto): Promise<Order> {
    const customer = await this.customersRepository.findOne({ where: { id: dto.customerId } });
    if (!customer) {
      throw new NotFoundException('Customer not found');
    }

    const order = this.ordersRepository.create({
      amount: dto.amount.toFixed(2),
      currency: dto.currency.toUpperCase(),
      status: OrderStatus.PENDING,
      customer,
    });

    return this.ordersRepository.save(order);
  }

  async findOne(id: number): Promise<Order> {
    const order = await this.ordersRepository.findOne({ where: { id }, relations: ['payments'] });
    if (!order) {
      throw new NotFoundException('Order not found');
    }
    return order;
  }
}
