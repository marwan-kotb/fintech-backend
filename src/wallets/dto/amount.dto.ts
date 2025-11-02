import { IsNumberString, IsOptional, Min } from 'class-validator';

export class AmountDto {
  @IsNumberString()
  amount: string; // numeric string in USD
}
