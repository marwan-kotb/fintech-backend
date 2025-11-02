import { User } from '../users/user.entity';
export declare class Product {
    id: string;
    merchant: User;
    name: string;
    price: string;
    availableUnits: number;
    isActive: boolean;
}
