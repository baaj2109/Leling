'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { LocalizedTrioInput } from './LocalizedTrioInput';
import { api } from '@/lib/api';
import { emptyTrio, type Collection, type Service } from '@/lib/types';

export function CollectionForm({ initial }: { initial?: Collection }) {
  const router = useRouter();
  const isNew = !initial;
  const [c, setC] = useState<Collection>(
    initial ?? {
      id: '',
      title: emptyTrio(),
      subtitle: emptyTrio(),
      serviceIds: [],
      iconSystemName: 'star.fill',
      heroColorHex: '#E94E1B',
      order: 99,
    },
  );
  const [services, setServices] = useState<Service[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.listServices().then(setServices).catch((e) => setError((e as Error).message));
  }, []);

  function toggleService(id: string) {
    setC((prev) => ({
      ...prev,
      serviceIds: prev.serviceIds.includes(id)
        ? prev.serviceIds.filter((x) => x !== id)
        : [...prev.serviceIds, id],
    }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      if (isNew) {
        const created = await api.createCollection(c);
        router.push(`/collections/${encodeURIComponent(created.id)}`);
      } else {
        await api.updateCollection(c.id, c);
        router.push('/collections');
      }
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit}>
      <div className="panel">
        <div className="row" style={{ gap: 16 }}>
          <label className="field" style={{ flex: 1 }}>
            <span>ID</span>
            <input
              value={c.id}
              placeholder={isNew ? '留空自動產生' : ''}
              disabled={!isNew}
              onChange={(e) => setC({ ...c, id: e.target.value })}
            />
          </label>
          <label className="field" style={{ width: 120 }}>
            <span>排序</span>
            <input
              type="number"
              value={c.order}
              onChange={(e) => setC({ ...c, order: Number(e.target.value) })}
            />
          </label>
          <label className="field" style={{ width: 200 }}>
            <span>SF Symbol</span>
            <input
              value={c.iconSystemName}
              onChange={(e) => setC({ ...c, iconSystemName: e.target.value })}
            />
          </label>
          <label className="field" style={{ width: 200 }}>
            <span>主題色 (Hex)</span>
            <input
              value={c.heroColorHex}
              onChange={(e) => setC({ ...c, heroColorHex: e.target.value })}
            />
          </label>
        </div>
      </div>

      <div className="panel">
        <LocalizedTrioInput
          label="標題"
          value={c.title}
          onChange={(v) => setC({ ...c, title: v })}
        />
        <LocalizedTrioInput
          label="副標"
          value={c.subtitle}
          onChange={(v) => setC({ ...c, subtitle: v })}
        />
      </div>

      <div className="panel">
        <strong>包含的服務（{c.serviceIds.length}）</strong>
        <div style={{ marginTop: 10, display: 'grid', gap: 6 }}>
          {services.map((s) => (
            <label key={s.id} className="row" style={{ gap: 8, fontSize: 14 }}>
              <input
                type="checkbox"
                checked={c.serviceIds.includes(s.id)}
                onChange={() => toggleService(s.id)}
                style={{ width: 'auto' }}
              />
              <span style={{ minWidth: 180 }}><code>{s.id}</code></span>
              <span>{s.name['zh-Hant']}</span>
              <span className="muted" style={{ marginLeft: 'auto' }}>NT$ {s.price}</span>
            </label>
          ))}
        </div>
      </div>

      {error && <div className="error">{error}</div>}

      <div className="row">
        <button type="submit" className="btn primary" disabled={submitting}>
          {submitting ? '儲存中…' : isNew ? '建立特集' : '儲存變更'}
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => router.push('/collections')}
          disabled={submitting}
        >
          取消
        </button>
      </div>
    </form>
  );
}
