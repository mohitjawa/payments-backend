import { Controller, Get, Param, ParseIntPipe, UseGuards } from '@nestjs/common';
import { TransactionsService } from './transactions.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('transactions')
export class TransactionsController {
  constructor(private readonly transactionsService: TransactionsService) {}

  @Get(':customerId')
  async getCustomerTransactions(
    @Param('customerId', ParseIntPipe) customerId: number,
  ) {
    return this.transactionsService.getCustomerTransactions(customerId);
  }
}
