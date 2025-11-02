import { Controller, Post, Body, Req, UseGuards, Get, Query, Header, BadRequestException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { WalletsService } from './wallets.service';
import { AmountDto } from './dto/amount.dto';
import { TransactionsQueryDto } from './dto/transactions.query.dto';
import { TxType } from '../common/enums';

@Controller('wallet')
@UseGuards(AuthGuard('jwt'))
export class WalletsController {
  constructor(private readonly svc: WalletsService) {}

  @Get()
  async getWallet(@Req() req) {
    const userId = req.user.userId;
    // attempt cache read first
    const cached = await this.svc['cacheManager']?.get?.(`wallet:${userId}:balance`);
    if (cached) return { balance: cached };
    const wallet = await this.svc.getWalletByUserId(userId);
    return { balance: wallet?.balance ?? '0.00' };
  }

  @Get('transactions')
  async getTransactions(@Req() req, @Query() q: TransactionsQueryDto) {
    const userId = req.user.userId;
    return this.svc.getTransactions(userId, q.page, q.pageSize);
  }

  @Post('deposit')
  async deposit(@Req() req, @Body() dto: AmountDto) {
    const userId = req.user.userId;
    const idem = req.headers['idempotency-key'] || req.headers['Idempotency-Key'];
    if (!idem) throw new BadRequestException('Idempotency-Key header required');
    return this.svc.mutateBalance(userId, dto.amount, TxType.DEPOSIT, String(idem));
  }

  @Post('withdraw')
  async withdraw(@Req() req, @Body() dto: AmountDto) {
    const userId = req.user.userId;
    const idem = req.headers['idempotency-key'] || req.headers['Idempotency-Key'];
    if (!idem) throw new BadRequestException('Idempotency-Key header required');
    return this.svc.mutateBalance(userId, dto.amount, TxType.WITHDRAW, String(idem));
  }
}
