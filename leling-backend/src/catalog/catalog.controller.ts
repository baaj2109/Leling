import {
  Body,
  Controller,
  Get,
  Inject,
  NotFoundException,
  Param,
  Patch,
} from '@nestjs/common';
import { FIRESTORE, FirestoreClient } from '../firebase/firestore.token';
import {
  DimensionInfo,
  MemberTierInfo,
  RecommendationStatusInfo,
} from '../common/types';

/**
 * Catalog: editable label/colour/icon definitions for fixed-set enums.
 * Read by every client; writable by admins.
 */
@Controller('catalog')
export class CatalogController {
  constructor(@Inject(FIRESTORE) private readonly db: FirestoreClient) {}

  // ---- dimensions ----

  @Get('dimensions')
  async listDimensions(): Promise<DimensionInfo[]> {
    const snap = await this.db.collection('dimensions').orderBy('order').get();
    return snap.docs.map((d) => d.data() as DimensionInfo);
  }

  @Patch('dimensions/:id')
  async updateDimension(
    @Param('id') id: string,
    @Body() patch: Partial<DimensionInfo>,
  ): Promise<DimensionInfo> {
    const ref = this.db.collection('dimensions').doc(id);
    const cur = await ref.get();
    if (!cur.exists) throw new NotFoundException();
    const next = { ...(cur.data() as DimensionInfo), ...patch, id: id as DimensionInfo['id'] };
    await ref.set(next);
    return next;
  }

  // ---- member tiers ----

  @Get('tiers')
  async listTiers(): Promise<MemberTierInfo[]> {
    const snap = await this.db.collection('memberTiers').orderBy('order').get();
    return snap.docs.map((d) => d.data() as MemberTierInfo);
  }

  @Patch('tiers/:id')
  async updateTier(
    @Param('id') id: string,
    @Body() patch: Partial<MemberTierInfo>,
  ): Promise<MemberTierInfo> {
    const ref = this.db.collection('memberTiers').doc(id);
    const cur = await ref.get();
    if (!cur.exists) throw new NotFoundException();
    const next = { ...(cur.data() as MemberTierInfo), ...patch, id: id as MemberTierInfo['id'] };
    await ref.set(next);
    return next;
  }

  // ---- recommendation statuses ----

  @Get('statuses')
  async listStatuses(): Promise<RecommendationStatusInfo[]> {
    const snap = await this.db.collection('recommendationStatuses').get();
    return snap.docs.map((d) => d.data() as RecommendationStatusInfo);
  }

  @Patch('statuses/:id')
  async updateStatus(
    @Param('id') id: string,
    @Body() patch: Partial<RecommendationStatusInfo>,
  ): Promise<RecommendationStatusInfo> {
    const ref = this.db.collection('recommendationStatuses').doc(id);
    const cur = await ref.get();
    if (!cur.exists) throw new NotFoundException();
    const next = {
      ...(cur.data() as RecommendationStatusInfo),
      ...patch,
      id: id as RecommendationStatusInfo['id'],
    };
    await ref.set(next);
    return next;
  }
}
