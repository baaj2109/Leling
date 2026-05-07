'use client';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useLocale } from '@/i18n/LocaleProvider';
import { useAuth } from '@/lib/AuthProvider';
import { api } from '@/lib/api';
import {
  EVENT_CATEGORY_DEFAULTS,
  type AppEvent,
} from '@/lib/types';
import { HeroBlock } from '@/components/HeroBlock';

type Tab = 'all' | 'mine' | 'hosted';

export default function EventsPage() {
  const { t, locale } = useLocale();
  const { user } = useAuth();
  const [events, setEvents] = useState<AppEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>('all');

  useEffect(() => {
    api
      .events()
      .then(setEvents)
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    if (!user) return events;
    if (tab === 'hosted') return events.filter((e) => e.hostUserId === user.id);
    if (tab === 'mine')
      return events.filter((e) => e.participantIds.includes(user.id));
    return events;
  }, [events, tab, user]);

  function fmtWhen(iso: string) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString(locale, {
      month: 'short',
      day: 'numeric',
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>{t('events.title')}</h1>
          <div className="sub">{t('events.subtitle')}</div>
        </div>
        {user && (
          <Link href="/events/new" className="btn-primary" style={{ textDecoration: 'none' }}>
            + {t('events.create')}
          </Link>
        )}
      </div>

      {user && (
        <div className="filter-row">
          {(['all', 'mine', 'hosted'] as Tab[]).map((k) => (
            <button
              key={k}
              type="button"
              className={tab === k ? 'active' : ''}
              onClick={() => setTab(k)}
            >
              {t(`events.tab.${k}`)}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="empty">{t('common.loading')}</div>
      ) : filtered.length === 0 ? (
        <div className="empty">
          <div className="icon">🎉</div>
          {t('events.empty')}
          {user && (
            <div style={{ marginTop: 14 }}>
              <Link href="/events/new" className="btn-primary" style={{ textDecoration: 'none' }}>
                + {t('events.create')}
              </Link>
            </div>
          )}
        </div>
      ) : (
        <div className="svc-grid">
          {filtered.map((e) => {
            const cat = EVENT_CATEGORY_DEFAULTS[e.category];
            const tint = e.themeColorHex || cat.hex;
            const isHost = user?.id === e.hostUserId;
            const joined = user ? e.participantIds.includes(user.id) : false;
            const remaining =
              e.maxParticipants > 0
                ? e.maxParticipants - e.participantIds.length
                : -1;
            return (
              <Link
                key={e.id}
                href={`/events/${encodeURIComponent(e.id)}`}
                className="card svc-card"
              >
                <HeroBlock emoji={cat.emoji} color={tint} height={120} />
                <div className="body">
                  <div className="meta">
                    <span className="chip" style={{ background: `${tint}24`, color: tint }}>
                      {t(`events.cat.${e.category}`)}
                    </span>
                    <StatusPill status={e.status} t={t} />
                  </div>
                  <h3>{e.title}</h3>
                  <div className="desc">📍 {e.location || '—'}</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: 13, color: 'var(--text-secondary)' }}>
                    <span>🕒 {fmtWhen(e.startsAt)}</span>
                    <span style={{ fontWeight: 700, color: 'var(--brand)' }}>
                      👥 {e.participantIds.length}
                      {e.maxParticipants > 0 && ` / ${e.maxParticipants}`}
                    </span>
                  </div>
                  <div style={{ marginTop: 8, fontSize: 12, color: 'var(--text-muted)' }}>
                    {isHost
                      ? t('events.host.you')
                      : `${t('events.host')}：${e.hostName}`}
                    {!isHost && joined && ` · ${t('events.joined')}`}
                    {remaining > 0 && ` · ${t('events.spots.left', { n: remaining })}`}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

function StatusPill({
  status,
  t,
}: {
  status: AppEvent['status'];
  t: (k: string) => string;
}) {
  const cls =
    status === 'open' ? 'pill-ok' :
    status === 'full' ? 'pill-warn' :
    status === 'cancelled' ? 'pill-cancel' : 'pill-mute';
  return <span className={`pill ${cls}`}>{t(`events.status.${status}`)}</span>;
}
