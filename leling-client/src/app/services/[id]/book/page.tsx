'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useLocale } from '@/i18n/LocaleProvider';
import { useCatalog } from '@/lib/CatalogProvider';
import { RequireAuth } from '@/lib/AuthProvider';
import { api } from '@/lib/api';
import { type Booking, type Service } from '@/lib/types';
import { HeroBlock } from '@/components/HeroBlock';

export default function BookServicePage() {
  return (
    <RequireAuth>
      <BookForm />
    </RequireAuth>
  );
}

function BookForm() {
  const params = useParams<{ id: string }>();
  const id = decodeURIComponent(params.id);
  const router = useRouter();
  const { t, pick } = useLocale();
  const { dimTint, dimEmoji, dimLabel } = useCatalog();
  const [svc, setSvc] = useState<Service | null>(null);
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [booking, setBooking] = useState<Booking | null>(null);

  useEffect(() => {
    api.service(id).then(setSvc);
  }, [id]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const b = await api.createBooking(id, note || undefined);
      setBooking(b);
    } catch (e) {
      alert((e as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  if (!svc) return <div className="empty">{t('common.loading')}</div>;
  const tint = svc.themeColorHex ?? dimTint(svc.dimension);

  if (booking) {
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
          {t('booking.success.title')}
        </h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 26 }}>
          {t('booking.success.body')}
        </p>
        <div className="card card-pad" style={{ textAlign: 'left', marginBottom: 24 }}>
          <div style={{ fontWeight: 800, color: 'var(--navy)', marginBottom: 4 }}>
            {pick(svc.name)}
          </div>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
            #{booking.id} · NT$ {booking.priceAtBooking}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
          <Link href="/orders" className="btn-primary">{t('booking.view.orders')}</Link>
          <Link href="/" className="btn-secondary">{t('booking.back.home')}</Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>{t('booking.title')}</h1>
          <div className="sub">{t('booking.summary')}</div>
        </div>
        <button className="btn-link" onClick={() => router.back()}>← 返回</button>
      </div>

      <div className="detail-grid">
        <form onSubmit={submit}>
          <div className="card" style={{ marginBottom: 18 }}>
            <HeroBlock emoji={dimEmoji(svc.dimension)} color={tint} height={180} />
            <div className="card-pad">
              <span className="chip" style={{ background: `${tint}24`, color: tint }}>
                {dimLabel(svc.dimension)}
              </span>
              <h2 style={{ margin: '8px 0 6px', fontSize: 22, fontWeight: 800 }}>
                {pick(svc.name)}
              </h2>
              <p style={{ color: 'var(--text-secondary)' }}>{pick(svc.description)}</p>
              <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginBottom: 0 }}>
                {t('service.provider')}：{pick(svc.provider)}
              </p>
            </div>
          </div>

          <div className="card card-pad">
            <div className="field" style={{ marginBottom: 0 }}>
              <label style={{ display: 'block', fontWeight: 700, marginBottom: 8 }}>
                {t('booking.note')}
              </label>
              <textarea
                rows={4}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={t('booking.note.placeholder')}
                style={{
                  width: '100%', padding: '12px 14px',
                  border: '1px solid var(--border)', borderRadius: 10,
                  font: 'inherit', resize: 'vertical',
                }}
              />
            </div>
          </div>
        </form>

        <aside className="book-side">
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: 0.5 }}>
            {t('booking.summary')}
          </div>
          <div className="price-block">
            <span className="price">NT$ {svc.price}</span>
            <span className="price-unit">/ 次</span>
          </div>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 18 }}>
            費用將從錢包扣除（規劃師確認後）。
          </div>
          <button
            type="button"
            className="btn-primary full"
            onClick={submit as unknown as () => void}
            disabled={submitting}
          >
            {submitting ? '送出中…' : t('booking.confirm')}
          </button>
        </aside>
      </div>
    </div>
  );
}
