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
  Query,
} from '@nestjs/common';
import { FIRESTORE, FirestoreClient } from '../firebase/firestore.token';
import { ALL_DIMENSIONS, Dimension, Service } from '../common/types';

@Controller('services')
export class ServicesController {
  constructor(@Inject(FIRESTORE) private readonly db: FirestoreClient) {}

  private get col() {
    return this.db.collection('services');
  }

  @Get('dimensions')
  async listDimensions() {
    const snap = await this.col.get();
    const counts: Record<string, number> = {};
    for (const doc of snap.docs) {
      const dim = (doc.data() as Service).dimension;
      counts[dim] = (counts[dim] ?? 0) + 1;
    }
    return ALL_DIMENSIONS.map((id) => ({ id, count: counts[id] ?? 0 }));
  }

  @Get()
  async list(@Query('dimension') dimension?: string): Promise<Service[]> {
    const ref = dimension
      ? this.col.where('dimension', '==', dimension)
      : this.col;
    if (dimension && !ALL_DIMENSIONS.includes(dimension as Dimension)) {
      throw new NotFoundException(`Unknown dimension: ${dimension}`);
    }
    const snap = await ref.get();
    return snap.docs.map((d) => d.data() as Service);
  }

  @Get(':id')
  async detail(@Param('id') id: string): Promise<Service> {
    const doc = await this.col.doc(id).get();
    if (!doc.exists) throw new NotFoundException(`Service not found: ${id}`);
    return doc.data() as Service;
  }

  @Post()
  async create(@Body() body: Partial<Service>): Promise<Service> {
    if (!body.dimension || !ALL_DIMENSIONS.includes(body.dimension as Dimension)) {
      throw new BadRequestException('dimension is required and must be valid');
    }
    if (!body.name || !body.description || !body.provider) {
      throw new BadRequestException('name, description, provider are required');
    }
    const id = body.id ?? `svc-${body.dimension}-${Date.now()}`;
    const created: Service = {
      id,
      dimension: body.dimension,
      name: body.name,
      description: body.description,
      provider: body.provider,
      price: body.price ?? 0,
      iconSystemName: body.iconSystemName ?? 'sparkles',
    };
    await this.col.doc(id).set(created);
    return created;
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() body: Partial<Service>,
  ): Promise<Service> {
    const ref = this.col.doc(id);
    const existing = await ref.get();
    if (!existing.exists) throw new NotFoundException();
    const next = { ...(existing.data() as Service), ...body, id };
    await ref.set(next);
    return next;
  }

  @Delete(':id')
  async remove(@Param('id') id: string): Promise<{ deleted: string }> {
    const ref = this.col.doc(id);
    const existing = await ref.get();
    if (!existing.exists) throw new NotFoundException();
    await ref.delete();
    return { deleted: id };
  }
}
