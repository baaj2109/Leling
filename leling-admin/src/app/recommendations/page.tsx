'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { useCatalog } from '@/lib/CatalogProvider';
import { type Recommendation } from '@/lib/types';

export default function RecommendationsPage() {
  const { statusLabel } = useCatalog();
  const [items, setItems] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      setItems(await api.listRecommendations());
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function onDelete(id: string) {
    if (!confirm(`確認刪除 ${id}？`)) return;
    try {
      await api.deleteRecommendation(id);
      load();
    } catch (e) {
      alert((e as Error).message);
    }
  }

  return (
    <div>
      <h2>建議清單</h2>
      <div className="toolbar">
        <div className="grow" />
        <Link className="btn primary" href="/recommendations/new">+ 新增清單</Link>
      </div>

      {error && <div className="error">{error}</div>}

      {loading ? (
        <div className="empty">載入中…</div>
      ) : items.length === 0 ? (
        <div className="empty">尚無建議清單</div>
      ) : (
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>服務週次</th>
              <th>規劃師</th>
              <th>狀態</th>
              <th>項目數</th>
              <th>建立時間</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {items.map((rec) => (
              <tr key={rec.id}>
                <td><code>{rec.id}</code></td>
                <td>{rec.weekOf}</td>
                <td>{rec.plannerName}</td>
                <td>
                  <span className={`tag ${rec.status === 'confirmed' ? 'ok' : rec.status === 'pending_confirmation' ? 'warn' : 'muted'}`}>
                    {statusLabel(rec.status)}
                  </span>
                </td>
                <td>{rec.items.length}</td>
                <td className="muted">{rec.createdAt}</td>
                <td className="actions">
                  <Link className="btn small" href={`/recommendations/${encodeURIComponent(rec.id)}`}>編輯</Link>
                  <button className="btn small danger" onClick={() => onDelete(rec.id)}>刪除</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
