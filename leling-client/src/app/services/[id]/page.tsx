'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useLocale } from '@/i18n/LocaleProvider';
import { useCatalog } from '@/lib/CatalogProvider';
import { useAuth } from '@/lib/AuthProvider';
import { api } from '@/lib/api';
import { type Service } from '@/lib/types';
import { HeroBlock } from '@/components/HeroBlock';

export default function ServiceDetailPage() {
  const params = useParams<{ id: string }>();
  const id = decodeURIComponent(params.id);
  const { t, pick } = useLocale();
  const { dimTint, dimEmoji, dimLabel } = useCatalog();
  const { user } = useAuth();
  const [svc, setSvc] = useState<Service | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.service(id).then(setSvc).catch((e) => setError((e as Error).message));
  }, [id]);

  if (error) return <div className="empty">{error}</div>;
  if (!svc) return <div className="empty">{t('common.loading')}</div>;

  const tint = svc.themeColorHex ?? dimTint(svc.dimension);
  const bookHref = user
    ? `/services/${encodeURIComponent(svc.id)}/book`
    : `/login?next=${encodeURIComponent(`/services/${svc.id}/book`)}`;

  return (
    <div>
      <div className="detail-hero">
        <HeroBlock emoji={dimEmoji(svc.dimension)} color={tint} height={280} />
      </div>
      <div className="detail-grid">
        <div className="detail-body">
          <div className="detail-meta">
            <span className="chip" style={{ background: `${tint}24`, color: tint }}>
              {dimLabel(svc.dimension)}
            </span>
          </div>
          <h1>{pick(svc.name)}</h1>

          {svc.tags && svc.tags.length > 0 && (
            <div className="detail-section">
              <div className="label">{t('service.tags')}</div>
              <div className="chip-row" style={{ marginTop: 4 }}>
                {svc.tags.map((tag) => (
                  <span
                    key={tag}
                    className="chip"
                    style={{ background: `${tint}24`, color: tint }}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="detail-section">
            <div className="label">{t('service.about')}</div>
            <div className="text">{pick(svc.description)}</div>
          </div>
          <div className="detail-section">
            <div className="label">{t('service.provider')}</div>
            <div className="text">{pick(svc.provider)}</div>
          </div>
        </div>

        <aside className="book-side">
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: 0.5 }}>
            {t('booking.summary')}
          </div>
          <div className="price-block">
            <span className="price">NT$ {svc.price}</span>
            <span className="price-unit">/ 次</span>
          </div>
          <Link href={bookHref} className="btn-primary full" style={{ textDecoration: 'none' }}>
            {t('service.book')}
          </Link>
          {!user && (
            <div className="help" style={{ marginTop: 10 }}>
              {t('auth.no.account')} <Link href="/signup">{t('auth.signup')}</Link>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
