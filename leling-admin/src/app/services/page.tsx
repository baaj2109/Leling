'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { useCatalog } from '@/lib/CatalogProvider';
import { type Dimension, type Service } from '@/lib/types';

export default function ServicesPage() {
  const { dimensions, dimLabel } = useCatalog();
  const [items, setItems] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dim, setDim] = useState<Dimension | ''>('');

  async function load() {
    setLoading(true);
    setError(null);
    try {
      setItems(await api.listServices(dim || undefined));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dim]);

  async function onDelete(id: string) {
    if (!confirm(`確認刪除 ${id}？`)) return;
    try {
      await api.deleteService(id);
      load();
    } catch (e) {
      alert((e as Error).message);
    }
  }

  return (
    <div>
      <h2>服務管理</h2>
      <div className="toolbar">
        <select value={dim} onChange={(e) => setDim(e.target.value as Dimension | '')}>
          <option value="">所有維度</option>
          {dimensions.map((d) => (
            <option key={d.id} value={d.id}>
              {d.label['zh-Hant']} ({d.id})
            </option>
          ))}
        </select>
        <div className="grow" />
        <Link className="btn primary" href="/services/new">
          + 新增服務
        </Link>
      </div>

      {error && <div className="error">{error}</div>}

      {loading ? (
        <div className="empty">載入中…</div>
      ) : items.length === 0 ? (
        <div className="empty">尚無服務</div>
      ) : (
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>維度</th>
              <th>名稱（繁中）</th>
              <th>提供商</th>
              <th style={{ textAlign: 'right' }}>價格</th>
              <th style={{ width: 180 }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {items.map((svc) => (
              <tr key={svc.id}>
                <td><code>{svc.id}</code></td>
                <td>
                  <span
                    className="tag"
                    style={{
                      background: `${dimensions.find((d) => d.id === svc.dimension)?.tintHex ?? '#999'}26`,
                      color: dimensions.find((d) => d.id === svc.dimension)?.tintHex ?? '#333',
                    }}
                  >
                    {dimLabel(svc.dimension)}
                  </span>
                </td>
                <td>{svc.name['zh-Hant']}</td>
                <td>{svc.provider['zh-Hant']}</td>
                <td style={{ textAlign: 'right' }}>NT$ {svc.price}</td>
                <td className="actions">
                  <Link className="btn small" href={`/services/${encodeURIComponent(svc.id)}`}>
                    編輯
                  </Link>
                  <button className="btn small danger" onClick={() => onDelete(svc.id)}>
                    刪除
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
