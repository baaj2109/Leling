import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { FIRESTORE, FirestoreClient } from '../firebase/firestore.token';
import { Booking, BookingStatus, Service } from '../common/types';

@Injectable()
export class BookingsService {
  constructor(@Inject(FIRESTORE) private readonly db: FirestoreClient) {}

  private get col() {
    return this.db.collection('bookings');
  }

  async listForUser(userId: string): Promise<Booking[]> {
    const snap = await this.col
      .where('userId', '==', userId)
      .get();
    return snap.docs
      .map((d) => d.data() as Booking)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async detail(userId: string, id: string): Promise<Booking> {
    const doc = await this.col.doc(id).get();
    if (!doc.exists) throw new NotFoundException();
    const b = doc.data() as Booking;
    if (b.userId !== userId) throw new NotFoundException();
    return b;
  }

  async create(
    userId: string,
    input: { serviceId: string; note?: string },
  ): Promise<Booking> {
    if (!input.serviceId) throw new BadRequestException('serviceId is required');
    const svcDoc = await this.db.collection('services').doc(input.serviceId).get();
    if (!svcDoc.exists) throw new NotFoundException('service not found');
    const svc = svcDoc.data() as Service;
    const booking: Booking = {
      id: `bk-${Date.now()}`,
      userId,
      serviceId: input.serviceId,
      priceAtBooking: svc.price,
      status: 'pending',
      note: input.note,
      createdAt: new Date().toISOString(),
    };
    await this.col.doc(booking.id).set(booking);
    return booking;
  }

  async cancel(userId: string, id: string): Promise<Booking> {
    return this.updateStatus(userId, id, 'cancelled');
  }

  async updateStatus(
    userId: string,
    id: string,
    status: BookingStatus,
  ): Promise<Booking> {
    const ref = this.col.doc(id);
    const doc = await ref.get();
    if (!doc.exists) throw new NotFoundException();
    const b = doc.data() as Booking;
    if (b.userId !== userId) throw new NotFoundException();
    const next = { ...b, status };
    await ref.set(next);
    return next;
  }
}
