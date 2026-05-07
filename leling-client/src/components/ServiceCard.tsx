'use client';
import Link from 'next/link';
import { useLocale } from '@/i18n/LocaleProvider';
import { useCatalog } from '@/lib/CatalogProvider';
import { type Service } from '@/lib/types';
import { HeroBlock } from './HeroBlock';

export function ServiceCard({ service }: { service: Service }) {
  const { t, pick } = useLocale();
  const { dimTint, dimEmoji, dimLabel } = useCatalog();
  const tint = service.themeColorHex ?? dimTint(service.dimension);
  return (
    <Link href={`/services/${encodeURIComponent(service.id)}`} className="card svc-card">
      <HeroBlock emoji={dimEmoji(service.dimension)} color={tint} height={120} />
      <div className="body">
        <div className="meta">
          <span className="chip" style={{ background: `${dimTint(service.dimension)}24`, color: dimTint(service.dimension) }}>
            {dimLabel(service.dimension)}
          </span>
          <span className="price">{t('market.price', { n: service.price })}</span>
        </div>
        <h3>{pick(service.name)}</h3>
        <div className="desc">{pick(service.description)}</div>
        {service.tags && service.tags.length > 0 && (
          <div className="chip-row">
            {service.tags.map((tag) => (
              <span
                key={tag}
                className="chip"
                style={{ background: `${tint}24`, color: tint }}
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}
