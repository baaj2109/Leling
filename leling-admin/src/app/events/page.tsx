'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import {
  EVENT_CATEGORY_LABEL,
  EVENT_STATUS_LABEL,
  type AppEvent,
  type EventStatus,
} from '@/lib/types';

const STATUS_PILL: Record<EventStatus, string> = {
  open: 'ok',
  full: 'warn',
  cancelled: 'muted',
  completed: 'muted',
};

export default function AdminEventsPage() {
  const [events, setEvents] = useState<AppEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      setEvents(await api.listEvents());
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    load();
  }, []);

  async function forceDelete(id: string) {
    if (!confirm(`管理員強制刪除活動 ${id}？`)) return;
    try {
      await api.adminDeleteEvent(id);
      load();
    } catch (e) {
      alert((e as Error).message);
    }
  }

  function fmtWhen(iso: string) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString('zh-Hant', {
      month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  }

  return (
    <div>
      <h2>活動管理</h2>
      <p className="muted" style={{ marginTop: -8, marginBottom: 16 }}>
        會員自發活動。管理員可強制更改狀態（例如標示為「已結束」）或刪除違規活動。
      </p>

      {error && <div className="error">{error}</div>}

      {loading ? (
        <div className="empty">載入中…</div>
      ) : events.length === 0 ? (
        <div className="empty">尚無活動</div>
      ) : (
        <table>
          <thead>
            <tr>
              <th>標題</th>
              <th>分類</th>
              <th>發起人</th>
              <th>時間</th>
              <th>地點</th>
              <th>人數</th>
              <th>狀態</th>
              <th style={{ width: 200 }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {events.map((e) => (
              <tr key={e.id}>
                <td>
                  <strong>{e.title}</strong>
                  <div className="muted" style={{ fontSize: 11 }}>{e.id}</div>
                </td>
                <td>
                  <span
                    className="tag"
                    style={{
                      background: `${e.themeColorHex}26`,
                      color: e.themeColorHex,
                    }}
                  >
                    {EVENT_CATEGORY_LABEL[e.category]}
                  </span>
                </td>
                <td>{e.hostName}</td>
                <td className="muted" style={{ fontSize: 13 }}>{fmtWhen(e.startsAt)}</td>
                <td className="muted" style={{ fontSize: 13 }}>{e.location || '—'}</td>
                <td>{e.participantIds.length}{e.maxParticipants ? ` / ${e.maxParticipants}` : ''}</td>
                <td>
                  <span className={`tag ${STATUS_PILL[e.status]}`}>
                    {EVENT_STATUS_LABEL[e.status]}
                  </span>
                </td>
                <td className="actions">
                  <Link className="btn small" href={`/events/${encodeURIComponent(e.id)}`}>
                    強制編輯
                  </Link>
                  <button
                    className="btn small danger"
                    onClick={() => forceDelete(e.id)}
                  >
                    強制刪除
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
