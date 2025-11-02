import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
export declare class ProductsController {
    private readonly svc;
    constructor(svc: ProductsService);
    listPublic(): Promise<import("./product.entity").Product[]>;
    create(req: any, dto: CreateProductDto): Promise<import("./product.entity").Product>;
}
