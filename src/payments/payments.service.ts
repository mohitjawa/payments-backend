import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Payment, PaymentStatus } from './payment.entity';
import { ChargePaymentDto } from './dto/charge-payment.dto';
import { Order, OrderStatus } from '../orders/order.entity';
import { WebhooksService } from '../webhooks/webhooks.service';
import { FraudService } from '../fraud/fraud.service';
import { randomUUID } from 'crypto';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Payment)
    private readonly paymentsRepository: Repository<Payment>,
    @InjectRepository(Order)
    private readonly ordersRepository: Repository<Order>,
    private readonly webhooksService: WebhooksService,
    private readonly fraudService: FraudService,
  ) {}

  async charge(dto: ChargePaymentDto): Promise<Payment> {
    const order = await this.ordersRepository.findOne({ where: { id: dto.orderId } });
    if (!order) {
      throw new NotFoundException('Order not found');
    }

    if (order.status === OrderStatus.PAID) {
      throw new BadRequestException('Order is already paid');
    }

    const amountNumber = Number(order.amount);
    const suspicious = this.fraudService.isPotentialFraud(amountNumber);

    const payment = this.paymentsRepository.create({
      order,
      amount: order.amount,
      status: PaymentStatus.PENDING,
      transactionId: randomUUID(),
    });

    await this.paymentsRepository.save(payment);

    let finalStatus: PaymentStatus;

    if (suspicious) {
      finalStatus = PaymentStatus.FAILED;
    } else {
      const success = Math.random() < 0.8;
      finalStatus = success ? PaymentStatus.PAID : PaymentStatus.FAILED;
    }

    payment.status = finalStatus;
    await this.paymentsRepository.save(payment);

    order.status =
      finalStatus === PaymentStatus.PAID ? OrderStatus.PAID : OrderStatus.FAILED;
    await this.ordersRepository.save(order);

    await this.webhooksService.sendPaymentWebhook(payment);

    return payment;
  }

  async findOne(id: number): Promise<Payment> {
    const payment = await this.paymentsRepository.findOne({ where: { id } });
    if (!payment) {
      throw new NotFoundException('Payment not found');
    }
    return payment;
  }
}
