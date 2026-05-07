'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import type { Collection } from '@/lib/types';

export default function CollectionsPage() {
  const [items, setItems] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      setItems(await api.listCollections());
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
    if (!confirm(`確認刪除特集 ${id}？`)) return;
    try {
      await api.deleteCollection(id);
      load();
    } catch (e) {
      alert((e as Error).message);
    }
  }

  return (
    <div>
      <h2>特集管理</h2>
      <div className="toolbar">
        <div className="grow" />
        <Link className="btn primary" href="/collections/new">+ 新增特集</Link>
      </div>

      {error && <div className="error">{error}</div>}

      {loading ? (
        <div className="empty">載入中…</div>
      ) : items.length === 0 ? (
        <div className="empty">尚無特集</div>
      ) : (
        <table>
          <thead>
            <tr>
              <th style={{ width: 60 }}>排序</th>
              <th>ID</th>
              <th>標題</th>
              <th>副標</th>
              <th>包含服務</th>
              <th style={{ width: 120 }}>主題色</th>
              <th style={{ width: 180 }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {items.map((c) => (
              <tr key={c.id}>
                <td>{c.order}</td>
                <td><code>{c.id}</code></td>
                <td>{c.title['zh-Hant']}</td>
                <td className="muted">{c.subtitle['zh-Hant']}</td>
                <td>{c.serviceIds.length}</td>
                <td>
                  <span style={{
                    display: 'inline-block',
                    width: 14, height: 14, borderRadius: 3,
                    background: c.heroColorHex,
                    verticalAlign: 'middle',
                    marginRight: 6,
                  }} />
                  <code>{c.heroColorHex}</code>
                </td>
                <td className="actions">
                  <Link className="btn small" href={`/collections/${encodeURIComponent(c.id)}`}>編輯</Link>
                  <button className="btn small danger" onClick={() => onDelete(c.id)}>刪除</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
