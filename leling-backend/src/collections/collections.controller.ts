import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  NotFoundException,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { FIRESTORE, FirestoreClient } from '../firebase/firestore.token';
import { Collection } from '../common/types';

@Controller('collections')
export class CollectionsController {
  constructor(@Inject(FIRESTORE) private readonly db: FirestoreClient) {}

  private get col() {
    return this.db.collection('collections');
  }

  @Get()
  async list(): Promise<Collection[]> {
    const snap = await this.col.orderBy('order').get();
    return snap.docs.map((d) => d.data() as Collection);
  }

  @Get(':id')
  async detail(@Param('id') id: string): Promise<Collection> {
    const doc = await this.col.doc(id).get();
    if (!doc.exists) throw new NotFoundException();
    return doc.data() as Collection;
  }

  @Post()
  async create(@Body() body: Partial<Collection>): Promise<Collection> {
    if (!body.title || !body.subtitle) {
      throw new BadRequestException('title and subtitle are required');
    }
    const id = body.id ?? `col-${Date.now()}`;
    const created: Collection = {
      id,
      title: body.title,
      subtitle: body.subtitle,
      serviceIds: body.serviceIds ?? [],
      iconSystemName: body.iconSystemName ?? 'star.fill',
      heroColorHex: body.heroColorHex ?? '#3D806F',
      order: body.order ?? 99,
    };
    await this.col.doc(id).set(created);
    return created;
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() body: Partial<Collection>,
  ): Promise<Collection> {
    const ref = this.col.doc(id);
    const existing = await ref.get();
    if (!existing.exists) throw new NotFoundException();
    const next = { ...(existing.data() as Collection), ...body, id };
    await ref.set(next);
    return next;
  }

  @Delete(':id')
  async remove(@Param('id') id: string): Promise<{ deleted: string }> {
    const ref = this.col.doc(id);
    if (!(await ref.get()).exists) throw new NotFoundException();
    await ref.delete();
    return { deleted: id };
  }
}
