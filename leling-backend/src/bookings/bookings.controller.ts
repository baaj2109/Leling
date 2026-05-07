import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser, AuthedUser } from '../auth/current-user.decorator';

@UseGuards(JwtAuthGuard)
@Controller('bookings')
export class BookingsController {
  constructor(private readonly svc: BookingsService) {}

  @Get()
  list(@CurrentUser() me: AuthedUser) {
    return this.svc.listForUser(me.id);
  }

  @Get(':id')
  detail(@CurrentUser() me: AuthedUser, @Param('id') id: string) {
    return this.svc.detail(me.id, id);
  }

  @Post()
  create(
    @CurrentUser() me: AuthedUser,
    @Body() body: { serviceId: string; note?: string },
  ) {
    return this.svc.create(me.id, body);
  }

  @Post(':id/cancel')
  cancel(@CurrentUser() me: AuthedUser, @Param('id') id: string) {
    return this.svc.cancel(me.id, id);
  }
}
