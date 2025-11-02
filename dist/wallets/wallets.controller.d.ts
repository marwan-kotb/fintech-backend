import { WalletsService } from './wallets.service';
import { AmountDto } from './dto/amount.dto';
import { TransactionsQueryDto } from './dto/transactions.query.dto';
export declare class WalletsController {
    private readonly svc;
    constructor(svc: WalletsService);
    getWallet(req: any): Promise<{
        balance: {};
    }>;
    getTransactions(req: any, q: TransactionsQueryDto): Promise<import("./wallet-transaction.entity").WalletTransaction[]>;
    deposit(req: any, dto: AmountDto): Promise<import("./wallet.entity").Wallet>;
    withdraw(req: any, dto: AmountDto): Promise<import("./wallet.entity").Wallet>;
}
