'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useCatalog } from '@/lib/CatalogProvider';
import { LocalizedTrioInput } from '@/components/LocalizedTrioInput';
import {
  emptyTrio,
  type Recommendation,
  type RecommendationStatus,
  type Service,
} from '@/lib/types';

export default function EditRecommendationPage() {
  const { statuses } = useCatalog();
  const params = useParams<{ id: string }>();
  const id = decodeURIComponent(params.id);
  const router = useRouter();
  const [rec, setRec] = useState<Recommendation | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [savingHeader, setSavingHeader] = useState(false);

  // New-item form state
  const [newServiceId, setNewServiceId] = useState('');
  const [newNote, setNewNote] = useState(emptyTrio());

  async function reload() {
    try {
      const [r, s] = await Promise.all([api.getRecommendation(id), api.listServices()]);
      setRec(r);
      setServices(s);
      if (!newServiceId && s.length) setNewServiceId(s[0].id);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  useEffect(() => {
    reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function saveHeader() {
    if (!rec) return;
    setSavingHeader(true);
    setError(null);
    try {
      const next = await api.updateRecommendation(rec.id, {
        weekOf: rec.weekOf,
        plannerName: rec.plannerName,
        status: rec.status,
      });
      setRec(next);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSavingHeader(false);
    }
  }

  async function toggleItem(itemId: string, selected: boolean) {
    if (!rec) return;
    try {
      setRec(await api.toggleRecommendationItem(rec.id, itemId, selected));
    } catch (e) {
      alert((e as Error).message);
    }
  }

  async function deleteItem(itemId: string) {
    if (!rec) return;
    if (!confirm('刪除此項目？')) return;
    try {
      setRec(await api.removeRecommendationItem(rec.id, itemId));
    } catch (e) {
      alert((e as Error).message);
    }
  }

  async function addItem() {
    if (!rec || !newServiceId) return;
    try {
      const next = await api.addRecommendationItem(rec.id, {
        serviceId: newServiceId,
        plannerNote: newNote,
        selected: true,
      });
      setRec(next);
      setNewNote(emptyTrio());
    } catch (e) {
      alert((e as Error).message);
    }
  }

  if (error && !rec) return <div className="error">{error}</div>;
  if (!rec) return <div className="empty">載入中…</div>;

  const serviceById = (sid: string) => services.find((s) => s.id === sid);

  return (
    <div>
      <h2>編輯建議清單 <code style={{ fontSize: 16 }}>{rec.id}</code></h2>

      <div className="panel">
        <div className="row" style={{ gap: 16 }}>
          <label className="field" style={{ flex: 1 }}>
            <span>服務週次</span>
            <input value={rec.weekOf} onChange={(e) => setRec({ ...rec, weekOf: e.target.value })} />
          </label>
          <label className="field" style={{ flex: 1 }}>
            <span>規劃師</span>
            <input
              value={rec.plannerName}
              onChange={(e) => setRec({ ...rec, plannerName: e.target.value })}
            />
          </label>
          <label className="field" style={{ width: 200 }}>
            <span>狀態</span>
            <select
              value={rec.status}
              onChange={(e) =>
                setRec({ ...rec, status: e.target.value as RecommendationStatus })
              }
            >
              {statuses.map((s) => (
                <option key={s.id} value={s.id}>{s.label['zh-Hant']}</option>
              ))}
            </select>
          </label>
        </div>
        <button className="btn primary" onClick={saveHeader} disabled={savingHeader}>
          {savingHeader ? '儲存中…' : '儲存基本資訊'}
        </button>
      </div>

      <h3 style={{ marginTop: 20 }}>項目（{rec.items.length}）</h3>
      {rec.items.length === 0 && (
        <div className="empty">尚無項目，從下方新增</div>
      )}
      {rec.items.map((it) => {
        const svc = serviceById(it.serviceId);
        return (
          <div key={it.id} className="panel">
            <div className="spaced">
              <div>
                <strong>
                  {svc ? svc.name['zh-Hant'] : it.serviceId}
                </strong>
                {svc && (
                  <span className="muted" style={{ marginLeft: 10 }}>
                    NT$ {svc.price} · {it.serviceId}
                  </span>
                )}
              </div>
              <div className="row">
                <label className="row" style={{ gap: 6, fontSize: 13 }}>
                  <input
                    type="checkbox"
                    checked={it.selected}
                    onChange={(e) => toggleItem(it.id, e.target.checked)}
                    style={{ width: 'auto' }}
                  />
                  已勾選
                </label>
                <button className="btn small danger" onClick={() => deleteItem(it.id)}>
                  刪除
                </button>
              </div>
            </div>
            <div className="muted" style={{ marginTop: 6, fontSize: 13 }}>
              規劃師備註：{it.plannerNote['zh-Hant']}
            </div>
          </div>
        );
      })}

      <div className="panel">
        <h3 style={{ marginTop: 0 }}>新增項目</h3>
        <label className="field">
          <span>服務</span>
          <select value={newServiceId} onChange={(e) => setNewServiceId(e.target.value)}>
            {services.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name['zh-Hant']} ({s.id})
              </option>
            ))}
          </select>
        </label>
        <LocalizedTrioInput
          label="規劃師備註"
          multiline
          value={newNote}
          onChange={setNewNote}
        />
        <button className="btn primary" onClick={addItem} disabled={!newServiceId}>
          + 加入項目（預設勾選）
        </button>
      </div>

      <div className="row">
        <button className="btn" onClick={() => router.push('/recommendations')}>
          回列表
        </button>
      </div>
    </div>
  );
}
