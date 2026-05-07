'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useLocale } from '@/i18n/LocaleProvider';
import { api } from '@/lib/api';
import type { Collection } from '@/lib/types';
import { HeroBlock } from '@/components/HeroBlock';

export default function CollectionsPage() {
  const { t, pick } = useLocale();
  const [items, setItems] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.collections().then((c) => {
      setItems(c.sort((a, b) => a.order - b.order));
      setLoading(false);
    });
  }, []);

  return (
    <div className="page">
      <div className="section">
        <h2>{t('collections.title')}</h2>
      </div>
      {loading ? (
        <div className="empty">{t('common.loading')}</div>
      ) : items.length === 0 ? (
        <div className="empty">
          <div className="icon">✨</div>
          {t('collections.empty')}
        </div>
      ) : (
        <div style={{ padding: '0 16px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          {items.map((c) => (
            <Link
              key={c.id}
              href={`/collections/${encodeURIComponent(c.id)}`}
              className="card"
              style={{ color: 'inherit' }}
            >
              <HeroBlock emoji="✨" color={c.heroColorHex} height={160} />
              <div className="card-pad">
                <h3 style={{ margin: '6px 0 4px', fontSize: 20, fontWeight: 800, color: 'var(--navy)' }}>
                  {pick(c.title)}
                </h3>
                <div style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
                  {pick(c.subtitle)}
                </div>
                <div style={{ marginTop: 6, fontSize: 13, fontWeight: 700, color: c.heroColorHex }}>
                  {t('collections.included', { n: c.serviceIds.length })}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
