import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { WalletService } from './wallet.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser, AuthedUser } from '../auth/current-user.decorator';

@UseGuards(JwtAuthGuard)
@Controller('wallet')
export class WalletController {
  constructor(private readonly svc: WalletService) {}

  @Get()
  summary(@CurrentUser() me: AuthedUser) {
    return this.svc.summary(me.id);
  }

  @Post('topup')
  topup(
    @CurrentUser() me: AuthedUser,
    @Body() body: { amount: number; source?: 'self' | 'family' },
  ) {
    return this.svc.topup(body.amount, body.source, me.id);
  }
}
