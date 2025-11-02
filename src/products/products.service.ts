import { Injectable, Inject } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './product.entity';
import { CreateProductDto } from './dto/create-product.dto';

import type { Cache } from 'cache-manager';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product) private readonly repo: Repository<Product>,
    @Inject('CACHE_MANAGER') private readonly cacheManager: Cache,
  ) {}

  async createProduct(merchantId: string, dto: CreateProductDto) {
    const p = this.repo.create({
      name: dto.name,
      price: dto.price,
      availableUnits: dto.availableUnits,
      isActive: dto.isActive ?? true,
      merchant: { id: merchantId } as any,
    });
    const saved = await this.repo.save(p);
    // invalidate public cache
  try { await this.cacheManager.del('products:active'); } catch (e) {}
  try { await this.cacheManager.set(`product:${saved.id}`, saved, 30); } catch (e) {}
    return saved;
  }

  async listActive() {
    const cached = await this.cacheManager.get('products:active');
    if (cached) return cached as Product[];
    const prods = await this.repo.createQueryBuilder('p')
      .where('p.isActive = :active', { active: true })
      .andWhere('p.availableUnits > 0')
      .getMany();
    await this.cacheManager.set('products:active', prods, 30);
    return prods;
  }
}
