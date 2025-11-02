import { Role } from '../common/enums';
import { Wallet } from '../wallets';
export declare class User {
    id: string;
    email: string;
    passwordHash: string;
    role: Role;
    wallet: Wallet;
}
