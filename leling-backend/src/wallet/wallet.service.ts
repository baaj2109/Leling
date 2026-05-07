import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { FIRESTORE, FirestoreClient } from '../firebase/firestore.token';
import { User, WalletTransaction } from '../common/types';

@Injectable()
export class WalletService {
  constructor(@Inject(FIRESTORE) private readonly db: FirestoreClient) {}

  private userRef(userId: string) {
    return this.db.collection('users').doc(userId);
  }

  async summary(userId: string) {
    const userDoc = await this.userRef(userId).get();
    if (!userDoc.exists) throw new NotFoundException();
    const user = userDoc.data() as User;

    const txSnap = await this.userRef(userId)
      .collection('transactions')
      .orderBy('createdAt', 'desc')
      .get();
    const transactions = txSnap.docs.map((d) => d.data() as WalletTransaction);
    return { balance: user.walletBalance, transactions };
  }

  async topup(amount: number, source: 'self' | 'family' = 'self', userId: string) {
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new BadRequestException('amount must be a positive number');
    }
    const tx: WalletTransaction = {
      id: `tx-${Date.now()}`,
      type: 'topup',
      amount,
      description: {
        'zh-Hant': source === 'family' ? '家屬代為儲值' : '會員自行儲值',
        'zh-Hans': source === 'family' ? '家属代为储值' : '会员自行储值',
        en: source === 'family' ? 'Family top-up' : 'Self top-up',
      },
      createdAt: new Date().toISOString(),
    };

    await this.db.runTransaction(async (t) => {
      const ref = this.userRef(userId);
      const doc = await t.get(ref);
      if (!doc.exists) throw new NotFoundException();
      const user = doc.data() as User;
      t.update(ref, { walletBalance: user.walletBalance + amount });
      t.set(ref.collection('transactions').doc(tx.id), tx);
    });
    return tx;
  }
}
