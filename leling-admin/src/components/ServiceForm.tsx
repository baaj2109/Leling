'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { LocalizedTrioInput } from './LocalizedTrioInput';
import { api } from '@/lib/api';
import { useCatalog } from '@/lib/CatalogProvider';
import { emptyTrio, type Dimension, type Service } from '@/lib/types';

export function ServiceForm({ initial }: { initial?: Service }) {
  const router = useRouter();
  const { dimensions, dimension: getDim } = useCatalog();
  const isNew = !initial;
  const fallbackDim = (dimensions[0]?.id ?? 'food') as Dimension;
  const [svc, setSvc] = useState<Service>(
    initial ?? {
      id: '',
      dimension: fallbackDim,
      name: emptyTrio(),
      description: emptyTrio(),
      provider: emptyTrio(),
      price: 0,
      iconSystemName: getDim(fallbackDim)?.iconSystemName ?? 'sparkles',
      tags: [],
      themeColorHex: getDim(fallbackDim)?.tintHex ?? '#E07A5F',
    },
  );
  const [tagsInput, setTagsInput] = useState((initial?.tags ?? []).join(', '));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    const payload: Service = { ...svc, tags };
    try {
      if (isNew) {
        const created = await api.createService(payload);
        router.push(`/services/${encodeURIComponent(created.id)}`);
      } else {
        await api.updateService(payload.id, payload);
        router.push('/services');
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
              value={svc.id}
              placeholder={isNew ? '留空自動產生' : ''}
              disabled={!isNew}
              onChange={(e) => setSvc({ ...svc, id: e.target.value })}
            />
          </label>
          <label className="field" style={{ width: 200 }}>
            <span>維度</span>
            <select
              value={svc.dimension}
              onChange={(e) => {
                const dim = e.target.value as Dimension;
                const info = getDim(dim);
                setSvc({
                  ...svc,
                  dimension: dim,
                  iconSystemName: info?.iconSystemName ?? svc.iconSystemName,
                  themeColorHex: info?.tintHex ?? svc.themeColorHex,
                });
              }}
            >
              {dimensions.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.label['zh-Hant']} — {d.id}
                </option>
              ))}
            </select>
          </label>
          <label className="field" style={{ width: 140 }}>
            <span>價格 (NT$)</span>
            <input
              type="number"
              value={svc.price}
              onChange={(e) => setSvc({ ...svc, price: Number(e.target.value) })}
            />
          </label>
          <label className="field" style={{ width: 200 }}>
            <span>SF Symbol 名稱</span>
            <input
              value={svc.iconSystemName}
              onChange={(e) => setSvc({ ...svc, iconSystemName: e.target.value })}
            />
          </label>
        </div>
        <div className="row" style={{ gap: 16 }}>
          <label className="field" style={{ flex: 1 }}>
            <span>標籤（用逗號分隔，例如：輕鬆, 適合輪椅, 規劃師同行）</span>
            <input
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="輕鬆, 規劃師同行"
            />
          </label>
          <label className="field" style={{ width: 180 }}>
            <span>主題色 (Hex)</span>
            <input
              value={svc.themeColorHex ?? ''}
              onChange={(e) => setSvc({ ...svc, themeColorHex: e.target.value })}
              placeholder="#E07A5F"
            />
          </label>
        </div>
      </div>

      <div className="panel">
        <LocalizedTrioInput
          label="服務名稱"
          value={svc.name}
          onChange={(v) => setSvc({ ...svc, name: v })}
        />
        <LocalizedTrioInput
          label="服務說明"
          multiline
          value={svc.description}
          onChange={(v) => setSvc({ ...svc, description: v })}
        />
        <LocalizedTrioInput
          label="服務提供商"
          value={svc.provider}
          onChange={(v) => setSvc({ ...svc, provider: v })}
        />
      </div>

      {error && <div className="error">{error}</div>}

      <div className="row">
        <button type="submit" className="btn primary" disabled={submitting}>
          {submitting ? '儲存中…' : isNew ? '建立服務' : '儲存變更'}
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => router.push('/services')}
          disabled={submitting}
        >
          取消
        </button>
      </div>
    </form>
  );
}
