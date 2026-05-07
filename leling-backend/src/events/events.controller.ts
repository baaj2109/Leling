import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { EventsService } from './events.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser, AuthedUser } from '../auth/current-user.decorator';
import { Event } from '../common/types';

@Controller('events')
export class EventsController {
  constructor(private readonly svc: EventsService) {}

  /** Public: anyone can browse the activity board. */
  @Get()
  async list(@Query('mine') mine?: string, @Query('userId') userId?: string) {
    if (mine === 'true' && userId) return this.svc.listForUser(userId);
    return this.svc.list();
  }

  @Get(':id')
  detail(@Param('id') id: string) {
    return this.svc.detail(id);
  }

  // ---- Member writes ----

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@CurrentUser() me: AuthedUser, @Body() body: Parameters<EventsService['create']>[1]) {
    return this.svc.create(me.id, body);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  update(
    @CurrentUser() me: AuthedUser,
    @Param('id') id: string,
    @Body() body: Partial<Event>,
  ) {
    return this.svc.update(me.id, id, body);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async remove(@CurrentUser() me: AuthedUser, @Param('id') id: string) {
    await this.svc.remove(me.id, id);
    return { deleted: id };
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/join')
  join(@CurrentUser() me: AuthedUser, @Param('id') id: string) {
    return this.svc.join(me.id, id);
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/leave')
  leave(@CurrentUser() me: AuthedUser, @Param('id') id: string) {
    return this.svc.leave(me.id, id);
  }

  // ---- Admin force-manage (no auth, used by admin SPA running locally) ----

  @Patch('admin/:id')
  adminUpdate(@Param('id') id: string, @Body() body: Partial<Event>) {
    return this.svc.adminUpdate(id, body);
  }

  @Delete('admin/:id')
  async adminRemove(@Param('id') id: string) {
    await this.svc.adminRemove(id);
    return { deleted: id, by: 'admin' };
  }
}
