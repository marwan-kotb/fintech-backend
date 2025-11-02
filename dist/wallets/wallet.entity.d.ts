import { User } from '../users/user.entity';
import { WalletTransaction } from './index';
export declare class Wallet {
    id: string;
    user: User;
    balance: string;
    transactions: WalletTransaction[];
}
