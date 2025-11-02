import { DataSource } from 'typeorm';
import { Order } from './order.entity';
import { User } from '../users/user.entity';
import { WalletsService } from '../wallets/wallets.service';
import { LoggingService } from '../common/logging.service';
import { ConfigService } from '@nestjs/config';
export declare class OrdersService {
    private readonly dataSource;
    private readonly walletsService;
    private readonly config;
    private readonly logger;
    private stripe;
    constructor(dataSource: DataSource, walletsService: WalletsService, config: ConfigService, logger: LoggingService);
    createOrder(user: User, dto: any, idempotencyKey: string, frontend?: string): Promise<Order | {
        order: Order;
        checkoutUrl?: undefined;
    } | {
        checkoutUrl: string | null;
        order?: undefined;
    }>;
}
