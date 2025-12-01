import {IsNumber, IsPositive, IsString, Length } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateOrderDto {
  @Type(() => Number)
  @IsNumber()
  @IsPositive()
  amount: number;

  @IsString()
  @Length(3, 10)
  currency: string;

  @Type(() => Number)
  @IsNumber()
  @IsPositive()
  customerId: number;
}
