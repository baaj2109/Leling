'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale } from '@/i18n/LocaleProvider';
import { api } from '@/lib/api';
import {
  EVENT_CATEGORIES,
  EVENT_CATEGORY_DEFAULTS,
  type AppEvent,
  type EventCategory,
} from '@/lib/types';

type Props = {
  initial?: AppEvent;
  /** Where to navigate after save. */
  redirectTo: string;
};

export function EventForm({ initial, redirectTo }: Props) {
  const router = useRouter();
  const { t } = useLocale();
  const isEdit = !!initial;
  const [form, setForm] = useState({
    title: initial?.title ?? '',
    description: initial?.description ?? '',
    category: (initial?.category ?? 'social') as EventCategory,
    startsAt: initial?.startsAt
      ? toLocalInput(initial.startsAt)
      : defaultStartsAt(),
    location: initial?.location ?? '',
    maxParticipants: initial?.maxParticipants ?? 0,
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const startsAt = new Date(form.startsAt).toISOString();
      const payload = { ...form, startsAt };
      if (isEdit) {
        await api.updateEvent(initial!.id, payload);
      } else {
        await api.createEvent(payload);
      }
      router.push(redirectTo);
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="form" style={{ maxWidth: 640 }}>
      <form onSubmit={onSubmit}>
        {error && <div className="err">{error}</div>}

        <div className="field">
          <label>{t('events.title.field')}</label>
          <input
            value={form.title}
            placeholder={t('events.title.placeholder')}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
          />
        </div>

        <div className="field">
          <label>{t('events.category')}</label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
            {EVENT_CATEGORIES.map((c) => {
              const meta = EVENT_CATEGORY_DEFAULTS[c];
              const active = form.category === c;
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => setForm({ ...form, category: c })}
                  style={{
                    padding: '12px 8px', borderRadius: 12,
                    border: '1px solid ' + (active ? meta.hex : 'var(--border)'),
                    background: active ? `${meta.hex}1a` : '#fff',
                    color: active ? meta.hex : 'var(--text-primary)',
                    cursor: 'pointer', fontWeight: 700, fontSize: 13,
                    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
                  }}
                >
                  <span style={{ fontSize: 20 }}>{meta.emoji}</span>
                  <span>{t(`events.cat.${c}`)}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="field">
          <label>{t('events.description')}</label>
          <textarea
            rows={4}
            value={form.description}
            placeholder={t('events.description.placeholder')}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            style={{ resize: 'vertical' }}
          />
        </div>

        <div className="field">
          <label>{t('events.startsAt')}</label>
          <input
            type="datetime-local"
            value={form.startsAt}
            onChange={(e) => setForm({ ...form, startsAt: e.target.value })}
            required
          />
        </div>

        <div className="field">
          <label>{t('events.location')}</label>
          <input
            value={form.location}
            placeholder={t('events.location.placeholder')}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
          />
        </div>

        <div className="field">
          <label>{t('events.maxParticipants')}</label>
          <input
            type="number"
            min={0}
            value={form.maxParticipants}
            onChange={(e) =>
              setForm({ ...form, maxParticipants: Number(e.target.value) })
            }
          />
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? '…' : t('common.save')}
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => router.back()}
          >
            {t('common.cancel')}
          </button>
        </div>
      </form>
    </div>
  );
}

function defaultStartsAt(): string {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  d.setHours(10, 0, 0, 0);
  return toLocalInput(d.toISOString());
}

/** Convert ISO string to a value compatible with <input type="datetime-local">. */
function toLocalInput(iso: string): string {
  const d = new Date(iso);
  const tzOffsetMs = d.getTimezoneOffset() * 60_000;
  return new Date(d.getTime() - tzOffsetMs).toISOString().slice(0, 16);
}
