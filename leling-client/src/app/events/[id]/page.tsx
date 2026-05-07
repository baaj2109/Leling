'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useLocale } from '@/i18n/LocaleProvider';
import { useAuth } from '@/lib/AuthProvider';
import { api } from '@/lib/api';
import { EVENT_CATEGORY_DEFAULTS, type AppEvent } from '@/lib/types';
import { HeroBlock } from '@/components/HeroBlock';

export default function EventDetailPage() {
  const params = useParams<{ id: string }>();
  const id = decodeURIComponent(params.id);
  const router = useRouter();
  const { t, locale } = useLocale();
  const { user } = useAuth();
  const [evt, setEvt] = useState<AppEvent | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    try {
      setEvt(await api.event(id));
    } catch (e) {
      setError((e as Error).message);
    }
  }
  useEffect(() => {
    load();
  }, [id]);

  if (error) return <div className="empty">{error}</div>;
  if (!evt) return <div className="empty">{t('common.loading')}</div>;

  const isHost = user?.id === evt.hostUserId;
  const joined = user ? evt.participantIds.includes(user.id) : false;
  const cat = EVENT_CATEGORY_DEFAULTS[evt.category];
  const tint = evt.themeColorHex || cat.hex;
  const remaining =
    evt.maxParticipants > 0 ? evt.maxParticipants - evt.participantIds.length : -1;

  function fmtWhen(iso: string) {
    const d = new Date(iso);
    return d.toLocaleString(locale, {
      year: 'numeric', month: 'long', day: 'numeric', weekday: 'long',
      hour: '2-digit', minute: '2-digit',
    });
  }

  async function join() {
    if (!user) {
      router.push(`/login?next=/events/${id}`);
      return;
    }
    setBusy(true);
    try { setEvt(await api.joinEvent(id)); }
    catch (e) { alert((e as Error).message); }
    finally { setBusy(false); }
  }
  async function leave() {
    if (!confirm(t('events.confirm.leave'))) return;
    setBusy(true);
    try { setEvt(await api.leaveEvent(id)); }
    catch (e) { alert((e as Error).message); }
    finally { setBusy(false); }
  }
  async function cancelEvent() {
    if (!confirm(t('events.confirm.cancel'))) return;
    setBusy(true);
    try { setEvt(await api.setEventStatus(id, 'cancelled')); }
    catch (e) { alert((e as Error).message); }
    finally { setBusy(false); }
  }
  async function deleteEvent() {
    if (!confirm(t('events.confirm.delete'))) return;
    setBusy(true);
    try {
      await api.deleteEvent(id);
      router.push('/events');
    } catch (e) {
      alert((e as Error).message);
      setBusy(false);
    }
  }

  const closed = evt.status === 'cancelled' || evt.status === 'completed';

  return (
    <div>
      <div className="detail-hero">
        <HeroBlock emoji={cat.emoji} color={tint} height={280} />
      </div>
      <div className="detail-grid">
        <div className="detail-body">
          <div className="detail-meta">
            <span className="chip" style={{ background: `${tint}24`, color: tint }}>
              {t(`events.cat.${evt.category}`)}
            </span>
            <span
              className={
                'pill ' + (
                  evt.status === 'open' ? 'pill-ok' :
                  evt.status === 'full' ? 'pill-warn' :
                  evt.status === 'cancelled' ? 'pill-cancel' : 'pill-mute'
                )
              }
            >
              {t(`events.status.${evt.status}`)}
            </span>
          </div>
          <h1>{evt.title}</h1>

          <div className="detail-section">
            <div className="label">{t('events.host')}</div>
            <div className="text">
              {isHost ? `${evt.hostName} (${t('events.host.you')})` : evt.hostName}
            </div>
          </div>
          <div className="detail-section">
            <div className="label">{t('events.startsAt')}</div>
            <div className="text">🕒 {fmtWhen(evt.startsAt)}</div>
          </div>
          <div className="detail-section">
            <div className="label">{t('events.location')}</div>
            <div className="text">📍 {evt.location || '—'}</div>
          </div>
          <div className="detail-section">
            <div className="label">{t('events.description')}</div>
            <div className="text" style={{ whiteSpace: 'pre-wrap' }}>{evt.description || '—'}</div>
          </div>
          <div className="detail-section">
            <div className="label">{t('events.participants')}</div>
            <div className="text">
              👥 {evt.participantIds.length}
              {evt.maxParticipants > 0
                ? ` / ${evt.maxParticipants}`
                : ` (${t('events.unlimited')})`}
              {remaining > 0 && ` · ${t('events.spots.left', { n: remaining })}`}
            </div>
          </div>
        </div>

        <aside className="book-side">
          {isHost ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <Link href={`/events/${encodeURIComponent(id)}/edit`} className="btn-primary full" style={{ textDecoration: 'none' }}>
                ✏️ {t('events.edit')}
              </Link>
              {!closed && (
                <button type="button" className="btn-secondary" onClick={cancelEvent} disabled={busy}>
                  {t('events.cancel.host')}
                </button>
              )}
              <button
                type="button"
                className="btn-secondary"
                style={{ color: '#b91c1c', borderColor: '#fecaca' }}
                onClick={deleteEvent}
                disabled={busy}
              >
                {t('events.delete')}
              </button>
            </div>
          ) : closed ? (
            <button className="btn-primary full" disabled>
              {t(`events.status.${evt.status}`)}
            </button>
          ) : joined ? (
            <button type="button" className="btn-secondary" style={{ width: '100%' }} onClick={leave} disabled={busy}>
              {t('events.leave')}
            </button>
          ) : evt.status === 'full' ? (
            <button className="btn-primary full" disabled>{t('events.status.full')}</button>
          ) : (
            <button type="button" className="btn-primary full" onClick={join} disabled={busy}>
              {busy ? '…' : t('events.join')}
            </button>
          )}
        </aside>
      </div>
    </div>
  );
}
