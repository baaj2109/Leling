'use client';
import Link from 'next/link';
import { useLocale } from '@/i18n/LocaleProvider';

export default function RecommendationConfirmedPage() {
  const { t } = useLocale();
  return (
    <div style={{ maxWidth: 480, margin: '60px auto', textAlign: 'center' }}>
      <div
        style={{
          width: 96, height: 96, borderRadius: '50%',
          background: 'rgba(5,150,105,0.18)', color: '#047857',
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 56, marginBottom: 20,
        }}
      >
        ✓
      </div>
      <h1 style={{ fontSize: 30, fontWeight: 900, marginBottom: 12 }}>
        {t('rec.confirmed.toast')}
      </h1>
      <p style={{ color: 'var(--text-secondary)', marginBottom: 26 }}>
        {t('booking.success.body')}
      </p>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
        <Link href="/orders" className="btn-primary">
          {t('booking.view.orders')}
        </Link>
        <Link href="/" className="btn-secondary">
          {t('booking.back.home')}
        </Link>
      </div>
    </div>
  );
}
