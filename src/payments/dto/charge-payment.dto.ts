import { IsNumber, IsPositive } from 'class-validator';
import { Type } from 'class-transformer';

export class ChargePaymentDto {
  @Type(() => Number)
  @IsNumber()
  @IsPositive()
  orderId: number;
}
