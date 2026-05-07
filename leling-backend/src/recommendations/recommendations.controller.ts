import {
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { RecommendationsService } from './recommendations.service';
import {
  Recommendation,
  RecommendationItem,
  RecommendationStatus,
} from '../common/types';

@Controller('recommendations')
export class RecommendationsController {
  constructor(private readonly svc: RecommendationsService) {}

  @Get('current')
  async current() {
    const cur = await this.svc.getCurrent();
    if (!cur) throw new NotFoundException();
    return cur;
  }

  @Get()
  list() {
    return this.svc.list();
  }

  @Get(':id')
  byId(@Param('id') id: string) {
    return this.svc.getById(id);
  }

  @Post()
  create(@Body() body: Partial<Recommendation>) {
    return this.svc.create(body);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body()
    body: { weekOf?: string; plannerName?: string; status?: RecommendationStatus },
  ) {
    return this.svc.updateHeader(id, body);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    await this.svc.remove(id);
    return { deleted: id };
  }

  @Post(':id/items')
  addItem(
    @Param('id') id: string,
    @Body() body: Omit<RecommendationItem, 'id'> & { id?: string },
  ) {
    return this.svc.addItem(id, body);
  }

  @Patch(':id/items/:itemId')
  toggle(
    @Param('id') id: string,
    @Param('itemId') itemId: string,
    @Body() body: { selected: boolean },
  ) {
    return this.svc.toggleItem(id, itemId, body.selected);
  }

  @Delete(':id/items/:itemId')
  removeItem(@Param('id') id: string, @Param('itemId') itemId: string) {
    return this.svc.removeItem(id, itemId);
  }

  @Post('confirm')
  confirm() {
    return this.svc.confirmCurrent();
  }

  /** Backward-compat for the iOS app: PATCH /recommendations/items/:itemId with selected. */
  @Patch('items/:itemId')
  async iosToggle(
    @Param('itemId') itemId: string,
    @Body() body: { selected: boolean },
  ) {
    const cur = await this.svc.getCurrent();
    if (!cur) throw new NotFoundException();
    return this.svc.toggleItem(cur.id, itemId, body.selected);
  }
}
