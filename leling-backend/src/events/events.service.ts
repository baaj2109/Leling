import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { FIRESTORE, FirestoreClient } from '../firebase/firestore.token';
import {
  Event,
  EventCategory,
  EventStatus,
  User,
} from '../common/types';

const VALID_CATEGORIES: EventCategory[] = [
  'walking',
  'reading',
  'dining',
  'exercise',
  'learning',
  'social',
  'travel',
  'other',
];

const CATEGORY_DEFAULTS: Record<EventCategory, { icon: string; hex: string }> = {
  walking: { icon: 'figure.walk', hex: '#81B29A' },
  reading: { icon: 'book.fill', hex: '#0077B6' },
  dining: { icon: 'fork.knife', hex: '#E07A5F' },
  exercise: { icon: 'figure.run', hex: '#D62828' },
  learning: { icon: 'graduationcap.fill', hex: '#3D405B' },
  social: { icon: 'person.3.fill', hex: '#F4A261' },
  travel: { icon: 'airplane', hex: '#0077B6' },
  other: { icon: 'sparkles', hex: '#6A4C93' },
};

interface CreateInput {
  title: string;
  description: string;
  category: EventCategory;
  startsAt: string;
  location: string;
  maxParticipants?: number;
  iconSystemName?: string;
  themeColorHex?: string;
}

@Injectable()
export class EventsService {
  constructor(@Inject(FIRESTORE) private readonly db: FirestoreClient) {}

  private get col() {
    return this.db.collection('events');
  }

  async list(): Promise<Event[]> {
    const snap = await this.col.get();
    return snap.docs
      .map((d) => d.data() as Event)
      .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  }

  async listForUser(userId: string): Promise<Event[]> {
    const all = await this.list();
    return all.filter(
      (e) => e.hostUserId === userId || e.participantIds.includes(userId),
    );
  }

  async detail(id: string): Promise<Event> {
    const doc = await this.col.doc(id).get();
    if (!doc.exists) throw new NotFoundException();
    return doc.data() as Event;
  }

  async create(userId: string, input: CreateInput): Promise<Event> {
    if (!input.title) throw new BadRequestException('title required');
    if (!VALID_CATEGORIES.includes(input.category)) {
      throw new BadRequestException('invalid category');
    }
    if (!input.startsAt) throw new BadRequestException('startsAt required');
    const userDoc = await this.db.collection('users').doc(userId).get();
    if (!userDoc.exists) throw new NotFoundException('host not found');
    const host = userDoc.data() as User;
    const defaults = CATEGORY_DEFAULTS[input.category];
    const id = `evt-${Date.now()}`;
    const event: Event = {
      id,
      hostUserId: userId,
      hostName: host.name,
      title: input.title,
      description: input.description ?? '',
      category: input.category,
      startsAt: input.startsAt,
      location: input.location ?? '',
      maxParticipants: input.maxParticipants ?? 0,
      participantIds: [userId], // host auto-joins
      status: 'open',
      iconSystemName: input.iconSystemName ?? defaults.icon,
      themeColorHex: input.themeColorHex ?? defaults.hex,
      createdAt: new Date().toISOString(),
    };
    await this.col.doc(id).set(event);
    return event;
  }

  /** Member edit. Only the host can do this. */
  async update(
    userId: string,
    id: string,
    patch: Partial<Event>,
  ): Promise<Event> {
    const existing = await this.detail(id);
    if (existing.hostUserId !== userId) {
      throw new ForbiddenException('only the host can edit this event');
    }
    return this.applyPatch(id, existing, patch);
  }

  /** Admin force-edit. No ownership check. */
  async adminUpdate(id: string, patch: Partial<Event>): Promise<Event> {
    const existing = await this.detail(id);
    return this.applyPatch(id, existing, patch);
  }

  private async applyPatch(
    id: string,
    existing: Event,
    patch: Partial<Event>,
  ): Promise<Event> {
    // Disallow re-assigning host or participants via PATCH; those have
    // dedicated endpoints below.
    const safe: Partial<Event> = { ...patch };
    delete safe.id;
    delete safe.hostUserId;
    delete safe.participantIds;
    delete safe.createdAt;
    if (safe.category && !VALID_CATEGORIES.includes(safe.category as EventCategory)) {
      throw new BadRequestException('invalid category');
    }
    const next: Event = { ...existing, ...safe, id };
    await this.col.doc(id).set(next);
    return next;
  }

  async remove(userId: string, id: string): Promise<void> {
    const existing = await this.detail(id);
    if (existing.hostUserId !== userId) {
      throw new ForbiddenException('only the host can delete this event');
    }
    await this.col.doc(id).delete();
  }

  async adminRemove(id: string): Promise<void> {
    const existing = await this.detail(id);
    await this.col.doc(existing.id).delete();
  }

  async join(userId: string, id: string): Promise<Event> {
    const existing = await this.detail(id);
    if (existing.status === 'cancelled' || existing.status === 'completed') {
      throw new BadRequestException(`event is ${existing.status}`);
    }
    if (existing.participantIds.includes(userId)) return existing;
    if (
      existing.maxParticipants > 0 &&
      existing.participantIds.length >= existing.maxParticipants
    ) {
      throw new BadRequestException('event is full');
    }
    const next: Event = {
      ...existing,
      participantIds: [...existing.participantIds, userId],
    };
    if (
      next.maxParticipants > 0 &&
      next.participantIds.length >= next.maxParticipants
    ) {
      next.status = 'full';
    }
    await this.col.doc(id).set(next);
    return next;
  }

  async leave(userId: string, id: string): Promise<Event> {
    const existing = await this.detail(id);
    if (existing.hostUserId === userId) {
      throw new BadRequestException('host cannot leave their own event; cancel it instead');
    }
    if (!existing.participantIds.includes(userId)) return existing;
    const next: Event = {
      ...existing,
      participantIds: existing.participantIds.filter((x) => x !== userId),
    };
    if (next.status === 'full') next.status = 'open';
    await this.col.doc(id).set(next);
    return next;
  }

  async setStatus(
    userId: string,
    id: string,
    status: EventStatus,
  ): Promise<Event> {
    return this.update(userId, id, { status });
  }
}
