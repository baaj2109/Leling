'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useLocale } from '@/i18n/LocaleProvider';
import { api } from '@/lib/api';
import type { Collection, Service } from '@/lib/types';
import { ServiceCard } from '@/components/ServiceCard';
import { HeroBlock } from '@/components/HeroBlock';

export default function CollectionDetailPage() {
  const params = useParams<{ id: string }>();
  const id = decodeURIComponent(params.id);
  const { t, pick } = useLocale();
  const [c, setC] = useState<Collection | null>(null);
  const [services, setServices] = useState<Service[]>([]);

  useEffect(() => {
    Promise.all([api.collection(id), api.services()]).then(([col, all]) => {
      setC(col);
      const map = new Map(all.map((s) => [s.id, s]));
      setServices(col.serviceIds.map((sid) => map.get(sid)).filter(Boolean) as Service[]);
    });
  }, [id]);

  if (!c) return <div className="empty">{t('common.loading')}</div>;

  return (
    <div className="page" style={{ paddingTop: 0 }}>
      <div style={{ position: 'relative' }}>
        <HeroBlock emoji="✨" color={c.heroColorHex} height={220} />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.4) 100%)',
          }}
        />
        <div style={{ position: 'absolute', left: 20, bottom: 20, color: '#fff' }}>
          <h1 style={{ margin: '0 0 4px', fontSize: 28, fontWeight: 900 }}>
            {pick(c.title)}
          </h1>
          <p style={{ margin: 0, opacity: 0.92 }}>{pick(c.subtitle)}</p>
        </div>
      </div>
      <div className="section">
        <h2>{t('collections.included', { n: services.length })}</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {services.map((s) => (
            <ServiceCard key={s.id} service={s} />
          ))}
        </div>
      </div>
    </div>
  );
}
