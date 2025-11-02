import { Wallet } from './wallet.entity';
import { TxType } from '../common/enums';
export declare class WalletTransaction {
    id: string;
    wallet: Wallet;
    type: TxType;
    amount: string;
    metadata?: string;
    createdAt: Date;
    idempotencyKey: string;
}
