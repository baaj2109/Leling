'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale } from '@/i18n/LocaleProvider';
import { useCatalog } from '@/lib/CatalogProvider';
import { RequireAuth } from '@/lib/AuthProvider';
import { api } from '@/lib/api';
import {
  type Recommendation,
  type Service,
} from '@/lib/types';

export default function RecommendationPage() {
  return (
    <RequireAuth>
      <Inner />
    </RequireAuth>
  );
}

function Inner() {
  const { t, pick } = useLocale();
  const { dimTint, dimEmoji } = useCatalog();
  const router = useRouter();
  const [rec, setRec] = useState<Recommendation | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  async function load() {
    try {
      const [r, s] = await Promise.all([api.currentRecommendation(), api.services()]);
      setRec(r);
      setServices(s);
    } catch (e) {
      setError((e as Error).message);
    }
  }
  useEffect(() => {
    load();
  }, []);

  async function toggle(itemId: string, current: boolean) {
    try {
      setRec(await api.toggleRecommendationItem(itemId, !current));
    } catch (e) {
      alert((e as Error).message);
    }
  }

  async function confirm() {
    try {
      await api.confirmRecommendation();
      router.push('/recommendation/confirmed');
    } catch (e) {
      alert((e as Error).message);
    }
  }

  if (error) return <div className="empty">{error}</div>;
  if (!rec) return <div className="empty">{t('common.loading')}</div>;
  if (rec.items.length === 0) return <div className="empty">{t('rec.empty')}</div>;

  const svcMap = new Map(services.map((s) => [s.id, s]));

  return (
    <div className="page">
      <div className="section">
        <h2>{t('rec.title')}</h2>
        <div style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 6 }}>
          {t('rec.subtitle', { planner: rec.plannerName })}
        </div>
        <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 12 }}>
          {t('rec.weekof', { date: rec.weekOf })}
        </div>

        {rec.items.map((it) => {
          const svc = svcMap.get(it.serviceId);
          const tint = svc ? svc.themeColorHex ?? dimTint(svc.dimension) : '#94A0B5';
          return (
            <div key={it.id} className="rec-item">
              <div className="head">
                <div className="iconbox" style={{ background: tint }}>
                  {svc ? dimEmoji(svc.dimension) : '•'}
                </div>
                <div>
                  <div style={{ fontWeight: 800, color: 'var(--navy)' }}>
                    {svc ? pick(svc.name) : it.serviceId}
                  </div>
                  {svc && (
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                      {t('market.price', { n: svc.price })}
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  className={`check ${it.selected ? 'on' : ''}`}
                  onClick={() => toggle(it.id, it.selected)}
                  aria-label="toggle"
                >
                  ✓
                </button>
              </div>
              <div className="note">
                <div className="label">{t('rec.note')}</div>
                {pick(it.plannerNote)}
              </div>
            </div>
          );
        })}

        <div style={{ marginTop: 18 }}>
          <button
            type="button"
            className="btn-primary"
            disabled={rec.status === 'confirmed'}
            onClick={confirm}
          >
            {t('rec.confirm')}
          </button>
        </div>
      </div>

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
