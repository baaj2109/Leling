import { Logger } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import {
  mockCollections,
  mockDimensions,
  mockMemberTiers,
  mockRecommendation,
  mockRecommendationStatuses,
  mockServices,
  mockTransactions,
  mockUser,
  mockUserPassword,
} from '../common/mock-data';
import type { FirestoreClient } from './firestore.token';

const log = new Logger('Seed');

/**
 * Seed each Firestore collection independently if it's empty. Idempotent —
 * safe to call on every boot, and adds new collections later without
 * touching existing ones.
 */
export async function seedIfEmpty(db: FirestoreClient): Promise<void> {
  // First-time setup: hash the seed user's password.
  const userWithHash = {
    ...mockUser,
    passwordHash: await bcrypt.hash(mockUserPassword, 10),
  };
  await seedCollection(db, 'users', [userWithHash], (u) => u.id);

  // transactions live as a sub-collection under user
  const txCol = db.collection('users').doc(mockUser.id).collection('transactions');
  if ((await txCol.limit(1).get()).empty) {
    const batch = db.batch();
    for (const tx of mockTransactions) batch.set(txCol.doc(tx.id), tx);
    await batch.commit();
    log.log(`Seeded ${mockTransactions.length} transactions.`);
  }

  await seedCollection(db, 'services', mockServices, (s) => s.id);
  await seedCollection(db, 'collections', mockCollections, (c) => c.id);
  await seedCollection(db, 'recommendations', [mockRecommendation], (r) => r.id);

  // catalog (editable enum-like data)
  await seedCollection(db, 'dimensions', mockDimensions, (d) => d.id);
  await seedCollection(db, 'memberTiers', mockMemberTiers, (t) => t.id);
  await seedCollection(db, 'recommendationStatuses', mockRecommendationStatuses, (s) => s.id);
}

async function seedCollection<T>(
  db: FirestoreClient,
  name: string,
  docs: T[],
  idOf: (doc: T) => string,
): Promise<void> {
  const ref = db.collection(name);
  const exists = await ref.limit(1).get();
  if (!exists.empty) return;
  const batch = db.batch();
  for (const d of docs) batch.set(ref.doc(idOf(d)), d as object);
  await batch.commit();
  log.log(`Seeded ${docs.length} into ${name}`);
}
