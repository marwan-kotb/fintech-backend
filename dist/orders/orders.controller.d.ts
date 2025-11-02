import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
export declare class OrdersController {
    private readonly svc;
    constructor(svc: OrdersService);
    create(req: any, dto: CreateOrderDto): Promise<import("./order.entity").Order | {
        order: import("./order.entity").Order;
        checkoutUrl?: undefined;
    } | {
        checkoutUrl: string | null;
        order?: undefined;
    }>;
}
