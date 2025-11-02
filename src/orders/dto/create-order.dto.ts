import { IsUUID, IsEnum } from 'class-validator';
import { PaymentMethod } from '../../common/enums';

export class CreateOrderDto {
  @IsUUID()
  productId: string;

  @IsEnum(PaymentMethod)
  paymentMethod: PaymentMethod;
}
