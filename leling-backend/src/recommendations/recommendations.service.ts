import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { FIRESTORE, FirestoreClient } from '../firebase/firestore.token';
import { Recommendation, RecommendationItem, RecommendationStatus } from '../common/types';

@Injectable()
export class RecommendationsService {
  constructor(@Inject(FIRESTORE) private readonly db: FirestoreClient) {}

  private get col() {
    return this.db.collection('recommendations');
  }

  /** Latest by weekOf descending. */
  async getCurrent(): Promise<Recommendation | null> {
    const snap = await this.col.orderBy('weekOf', 'desc').limit(1).get();
    if (snap.empty) return null;
    return snap.docs[0].data() as Recommendation;
  }

  async list(): Promise<Recommendation[]> {
    const snap = await this.col.orderBy('weekOf', 'desc').get();
    return snap.docs.map((d) => d.data() as Recommendation);
  }

  async getById(id: string): Promise<Recommendation> {
    const doc = await this.col.doc(id).get();
    if (!doc.exists) throw new NotFoundException();
    return doc.data() as Recommendation;
  }

  async create(input: Partial<Recommendation>): Promise<Recommendation> {
    const id = input.id ?? `rec-${Date.now()}`;
    const rec: Recommendation = {
      id,
      weekOf: input.weekOf ?? new Date().toISOString().slice(0, 10),
      plannerName: input.plannerName ?? '規劃師',
      status: input.status ?? 'pending_confirmation',
      createdAt: new Date().toISOString(),
      items: input.items ?? [],
    };
    await this.col.doc(id).set(rec);
    return rec;
  }

  async updateHeader(
    id: string,
    patch: { weekOf?: string; plannerName?: string; status?: RecommendationStatus },
  ): Promise<Recommendation> {
    const ref = this.col.doc(id);
    const existing = await ref.get();
    if (!existing.exists) throw new NotFoundException();
    const next = { ...(existing.data() as Recommendation), ...patch, id };
    await ref.set(next);
    return next;
  }

  async remove(id: string): Promise<void> {
    const ref = this.col.doc(id);
    const existing = await ref.get();
    if (!existing.exists) throw new NotFoundException();
    await ref.delete();
  }

  async toggleItem(id: string, itemId: string, selected: boolean): Promise<Recommendation> {
    const ref = this.col.doc(id);
    const snap = await ref.get();
    if (!snap.exists) throw new NotFoundException();
    const rec = snap.data() as Recommendation;
    const item = rec.items.find((i) => i.id === itemId);
    if (!item) throw new NotFoundException(`Item not found: ${itemId}`);
    item.selected = selected;
    await ref.set(rec);
    return rec;
  }

  async addItem(id: string, item: Omit<RecommendationItem, 'id'> & { id?: string }): Promise<Recommendation> {
    const ref = this.col.doc(id);
    const snap = await ref.get();
    if (!snap.exists) throw new NotFoundException();
    const rec = snap.data() as Recommendation;
    const newItem: RecommendationItem = {
      id: item.id ?? `item-${Date.now()}`,
      serviceId: item.serviceId,
      plannerNote: item.plannerNote,
      selected: item.selected ?? false,
    };
    rec.items.push(newItem);
    await ref.set(rec);
    return rec;
  }

  async removeItem(id: string, itemId: string): Promise<Recommendation> {
    const ref = this.col.doc(id);
    const snap = await ref.get();
    if (!snap.exists) throw new NotFoundException();
    const rec = snap.data() as Recommendation;
    rec.items = rec.items.filter((i) => i.id !== itemId);
    await ref.set(rec);
    return rec;
  }

  async confirmCurrent(): Promise<Recommendation> {
    const cur = await this.getCurrent();
    if (!cur) throw new NotFoundException();
    return this.updateHeader(cur.id, { status: 'confirmed' });
  }
}
