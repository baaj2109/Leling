'use client';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { api } from '@/lib/api';
import { useLocale } from '@/i18n/LocaleProvider';
import { useCatalog } from '@/lib/CatalogProvider';
import { type Dimension, type Service } from '@/lib/types';
import { ServiceCard } from '@/components/ServiceCard';

export default function ServicesPage() {
  const params = useSearchParams();
  const initial = (params.get('dimension') as Dimension) || '';
  const { t, pick } = useLocale();
  const { dimensions } = useCatalog();
  const [dim, setDim] = useState<Dimension | ''>(initial);
  const [items, setItems] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.services(dim || undefined).then((s) => {
      setItems(s);
      setLoading(false);
    });
  }, [dim]);

  return (
    <div className="page">
      <div className="section">
        <h2>{t('market.title')}</h2>
      </div>
      <div className="filter-row">
        <button
          type="button"
          className={dim === '' ? 'active' : ''}
          onClick={() => setDim('')}
        >
          {t('market.filter.all')}
        </button>
        {dimensions.map((d) => (
          <button
            key={d.id}
            type="button"
            className={dim === d.id ? 'active' : ''}
            onClick={() => setDim(d.id === dim ? '' : d.id)}
          >
            {pick(d.label)}
          </button>
        ))}
      </div>
      <div className="section">
        <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 10 }}>
          {t('market.servicecount', { n: items.length })}
        </div>
        {loading ? (
          <div className="empty">{t('common.loading')}</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {items.map((s) => (
              <ServiceCard key={s.id} service={s} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
