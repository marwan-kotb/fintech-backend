import { Controller, Post, Body, UseGuards, Req, Get } from '@nestjs/common';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

@Controller('products')
export class ProductsController {
  constructor(private readonly svc: ProductsService) {}

  @Get()
  async listPublic() {
    return this.svc.listActive();
  }

  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('merchant')
  @Post()
  async create(@Req() req, @Body() dto: CreateProductDto) {
    const merchantId = req.user.userId;
    return this.svc.createProduct(merchantId, dto);
  }
}
