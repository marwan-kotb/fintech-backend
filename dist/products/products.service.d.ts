import { Repository } from 'typeorm';
import { Product } from './product.entity';
import { CreateProductDto } from './dto/create-product.dto';
import type { Cache } from 'cache-manager';
export declare class ProductsService {
    private readonly repo;
    private readonly cacheManager;
    constructor(repo: Repository<Product>, cacheManager: Cache);
    createProduct(merchantId: string, dto: CreateProductDto): Promise<Product>;
    listActive(): Promise<Product[]>;
}
