'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useLocale } from '@/i18n/LocaleProvider';
import { useCatalog } from '@/lib/CatalogProvider';
import { RequireAuth } from '@/lib/AuthProvider';
import { api } from '@/lib/api';
import { type Booking, type Service } from '@/lib/types';

export default function OrdersPage() {
  return (
    <RequireAuth>
      <Inner />
    </RequireAuth>
  );
}

function Inner() {
  const { t, pick, locale } = useLocale();
  const { dimTint, dimEmoji } = useCatalog();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [serviceMap, setServiceMap] = useState<Record<string, Service>>({});
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const [b, s] = await Promise.all([api.bookings(), api.services()]);
    setBookings(b);
    setServiceMap(Object.fromEntries(s.map((x) => [x.id, x])));
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function cancel(id: string) {
    if (!confirm(t('orders.cancel') + '?')) return;
    try {
      await api.cancelBooking(id);
      load();
    } catch (e) {
      alert((e as Error).message);
    }
  }

  function fmtDate(iso: string) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString(locale, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  return (
    <div>
      <div className="page-head">
        <h1>{t('orders.title')}</h1>
      </div>

      {loading ? (
        <div className="empty">{t('common.loading')}</div>
      ) : bookings.length === 0 ? (
        <div className="empty">
          <div className="icon">📋</div>
          {t('orders.empty')}
          <div style={{ marginTop: 14 }}>
            <Link href="/services" className="btn-secondary">
              {t('nav.market')}
            </Link>
          </div>
        </div>
      ) : (
        <div>
          {bookings.map((b) => {
            const svc = serviceMap[b.serviceId];
            const tint = svc ? svc.themeColorHex ?? dimTint(svc.dimension) : '#94A0B5';
            const pillCls =
              b.status === 'confirmed' ? 'pill-ok' :
              b.status === 'pending' ? 'pill-warn' :
              b.status === 'cancelled' ? 'pill-cancel' : 'pill-mute';
            return (
              <div key={b.id} className="order-row">
                <div className="iconbox" style={{ background: tint }}>
                  {svc ? dimEmoji(svc.dimension) : '•'}
                </div>
                <div>
                  <div className="name">{svc ? pick(svc.name) : b.serviceId}</div>
                  <div className="when">#{b.id} · {fmtDate(b.createdAt)}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 800, color: 'var(--brand)', marginBottom: 4 }}>
                    NT$ {b.priceAtBooking}
                  </div>
                  <span className={`pill ${pillCls}`}>{t(`orders.status.${b.status}`)}</span>
                  {b.status === 'pending' && (
                    <div style={{ marginTop: 8 }}>
                      <button className="btn-link" onClick={() => cancel(b.id)}>
                        {t('orders.cancel')}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
