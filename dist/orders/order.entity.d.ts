import { User } from '../users/user.entity';
import { Product } from '../products/product.entity';
import { PaymentMethod, PaymentStatus } from '../common/enums';
export declare class Order {
    id: string;
    user: User;
    merchant: User;
    product: Product;
    amount: string;
    paymentMethod: PaymentMethod;
    status: PaymentStatus;
    paymentProviderId?: string;
    createdAt: Date;
    idempotencyKey: string;
}
