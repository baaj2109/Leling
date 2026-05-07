'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import {
  EVENT_CATEGORIES,
  EVENT_CATEGORY_LABEL,
  EVENT_STATUS_LABEL,
  type AppEvent,
  type EventCategory,
  type EventStatus,
} from '@/lib/types';

const STATUSES: EventStatus[] = ['open', 'full', 'cancelled', 'completed'];

export default function AdminEditEventPage() {
  const params = useParams<{ id: string }>();
  const id = decodeURIComponent(params.id);
  const router = useRouter();
  const [evt, setEvt] = useState<AppEvent | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.getEvent(id).then(setEvt).catch((e) => setError((e as Error).message));
  }, [id]);

  async function save() {
    if (!evt) return;
    setSubmitting(true);
    setError(null);
    try {
      await api.adminUpdateEvent(evt.id, {
        title: evt.title,
        description: evt.description,
        category: evt.category,
        startsAt: evt.startsAt,
        location: evt.location,
        maxParticipants: evt.maxParticipants,
        status: evt.status,
        themeColorHex: evt.themeColorHex,
        iconSystemName: evt.iconSystemName,
      });
      router.push('/events');
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  if (error && !evt) return <div className="error">{error}</div>;
  if (!evt) return <div className="empty">載入中…</div>;

  return (
    <div>
      <h2>強制編輯活動</h2>
      <p className="muted" style={{ marginTop: -8, marginBottom: 16 }}>
        管理員權限不需活動發起人同意即可變更內容或狀態。發起人是 <strong>{evt.hostName}</strong> ({evt.hostUserId})。
      </p>

      <div className="panel">
        <label className="field">
          <span>標題</span>
          <input
            value={evt.title}
            onChange={(e) => setEvt({ ...evt, title: e.target.value })}
          />
        </label>

        <div className="row" style={{ gap: 16 }}>
          <label className="field" style={{ flex: 1 }}>
            <span>分類</span>
            <select
              value={evt.category}
              onChange={(e) =>
                setEvt({ ...evt, category: e.target.value as EventCategory })
              }
            >
              {EVENT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {EVENT_CATEGORY_LABEL[c]}
                </option>
              ))}
            </select>
          </label>

          <label className="field" style={{ flex: 1 }}>
            <span>狀態</span>
            <select
              value={evt.status}
              onChange={(e) =>
                setEvt({ ...evt, status: e.target.value as EventStatus })
              }
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {EVENT_STATUS_LABEL[s]}
                </option>
              ))}
            </select>
          </label>

          <label className="field" style={{ width: 160 }}>
            <span>主題色</span>
            <input
              value={evt.themeColorHex}
              onChange={(e) => setEvt({ ...evt, themeColorHex: e.target.value })}
            />
          </label>
        </div>

        <div className="row" style={{ gap: 16 }}>
          <label className="field" style={{ flex: 1 }}>
            <span>開始時間 (ISO)</span>
            <input
              value={evt.startsAt}
              onChange={(e) => setEvt({ ...evt, startsAt: e.target.value })}
            />
          </label>

          <label className="field" style={{ flex: 1 }}>
            <span>地點</span>
            <input
              value={evt.location}
              onChange={(e) => setEvt({ ...evt, location: e.target.value })}
            />
          </label>

          <label className="field" style={{ width: 140 }}>
            <span>人數上限</span>
            <input
              type="number"
              value={evt.maxParticipants}
              onChange={(e) =>
                setEvt({ ...evt, maxParticipants: Number(e.target.value) })
              }
            />
          </label>
        </div>

        <label className="field">
          <span>活動內容</span>
          <textarea
            rows={4}
            value={evt.description}
            onChange={(e) => setEvt({ ...evt, description: e.target.value })}
          />
        </label>

        <div className="muted" style={{ fontSize: 13, marginTop: 4 }}>
          目前報名：{evt.participantIds.length}
          {evt.maxParticipants ? ` / ${evt.maxParticipants}` : ''}
        </div>
      </div>

      {error && <div className="error">{error}</div>}

      <div className="row">
        <button className="btn primary" onClick={save} disabled={submitting}>
          {submitting ? '儲存中…' : '強制儲存'}
        </button>
        <button className="btn" onClick={() => router.push('/events')}>
          取消
        </button>
      </div>
    </div>
  );
}
