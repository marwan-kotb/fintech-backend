import { Controller, Post, UseGuards, Body, Req, BadRequestException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';

@Controller('orders')
@UseGuards(AuthGuard('jwt'))
export class OrdersController {
  constructor(private readonly svc: OrdersService) {}

  @Post()
  async create(@Req() req, @Body() dto: CreateOrderDto) {
    const idempotencyKey = req.headers['idempotency-key'] || req.headers['Idempotency-Key'];
    if (!idempotencyKey) throw new BadRequestException('Idempotency-Key header required');
    const user = { id: req.user.userId } as any;
    return this.svc.createOrder(user, dto, String(idempotencyKey));
  }
}
