'use client';
import { useState } from 'react';
import { LocalizedTrioInput } from '@/components/LocalizedTrioInput';
import { api } from '@/lib/api';
import { useCatalog } from '@/lib/CatalogProvider';
import type {
  DimensionInfo,
  LocalizedTrio,
  MemberTierInfo,
  RecommendationStatusInfo,
} from '@/lib/types';

export default function CatalogPage() {
  const { dimensions, tiers, statuses, reload } = useCatalog();
  const [error, setError] = useState<string | null>(null);

  return (
    <div>
      <h2>系統選單</h2>
      <p className="muted" style={{ marginTop: -8, marginBottom: 16 }}>
        以下資料儲存在 Firestore，編輯後 iOS / 會員端 / 後台都會即時拿到新的內容。
      </p>

      {error && <div className="error">{error}</div>}

      <Section title="七大生活維度">
        {dimensions.map((d) => (
          <DimensionRow
            key={d.id}
            dim={d}
            onSave={async (next) => {
              try {
                await api.updateDimension(d.id, next);
                await reload();
              } catch (e) {
                setError((e as Error).message);
              }
            }}
          />
        ))}
      </Section>

      <Section title="會員等級">
        {tiers.map((t) => (
          <TierRow
            key={t.id}
            tier={t}
            onSave={async (label) => {
              try {
                await api.updateTier(t.id, { label });
                await reload();
              } catch (e) {
                setError((e as Error).message);
              }
            }}
          />
        ))}
      </Section>

      <Section title="建議清單狀態">
        {statuses.map((s) => (
          <StatusRow
            key={s.id}
            status={s}
            onSave={async (label) => {
              try {
                await api.updateStatus(s.id, { label });
                await reload();
              } catch (e) {
                setError((e as Error).message);
              }
            }}
          />
        ))}
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 28 }}>
      <h3 style={{ marginBottom: 10 }}>{title}</h3>
      {children}
    </div>
  );
}

function DimensionRow({
  dim,
  onSave,
}: {
  dim: DimensionInfo;
  onSave: (patch: Partial<DimensionInfo>) => Promise<void>;
}) {
  const [draft, setDraft] = useState<DimensionInfo>(dim);
  const [saving, setSaving] = useState(false);
  const dirty = JSON.stringify(draft) !== JSON.stringify(dim);

  return (
    <div className="panel">
      <div className="row" style={{ gap: 16, marginBottom: 8 }}>
        <strong style={{ minWidth: 120 }}><code>{dim.id}</code></strong>
        <label className="field" style={{ width: 130 }}>
          <span>排序</span>
          <input
            type="number"
            value={draft.order}
            onChange={(e) => setDraft({ ...draft, order: Number(e.target.value) })}
          />
        </label>
        <label className="field" style={{ width: 200 }}>
          <span>SF Symbol</span>
          <input
            value={draft.iconSystemName}
            onChange={(e) => setDraft({ ...draft, iconSystemName: e.target.value })}
          />
        </label>
        <label className="field" style={{ width: 100 }}>
          <span>Emoji</span>
          <input
            value={draft.emoji}
            onChange={(e) => setDraft({ ...draft, emoji: e.target.value })}
          />
        </label>
        <label className="field" style={{ width: 160 }}>
          <span>主題色 (Hex)</span>
          <input
            value={draft.tintHex}
            onChange={(e) => setDraft({ ...draft, tintHex: e.target.value })}
          />
        </label>
        <span
          style={{
            display: 'inline-block',
            width: 24,
            height: 24,
            borderRadius: 6,
            background: draft.tintHex,
            border: '1px solid var(--border)',
            alignSelf: 'flex-end',
            marginBottom: 14,
          }}
        />
      </div>
      <LocalizedTrioInput
        label="名稱"
        value={draft.label}
        onChange={(v) => setDraft({ ...draft, label: v })}
      />
      <LocalizedTrioInput
        label="副標"
        value={draft.subtitle}
        onChange={(v) => setDraft({ ...draft, subtitle: v })}
      />
      <button
        className="btn primary"
        disabled={!dirty || saving}
        onClick={async () => {
          setSaving(true);
          await onSave(draft);
          setSaving(false);
        }}
      >
        {saving ? '儲存中…' : '儲存'}
      </button>
    </div>
  );
}

function TierRow({
  tier,
  onSave,
}: {
  tier: MemberTierInfo;
  onSave: (label: LocalizedTrio) => Promise<void>;
}) {
  const [label, setLabel] = useState(tier.label);
  const dirty = JSON.stringify(label) !== JSON.stringify(tier.label);
  const [saving, setSaving] = useState(false);
  return (
    <div className="panel">
      <div className="row" style={{ marginBottom: 8 }}>
        <strong><code>{tier.id}</code></strong>
      </div>
      <LocalizedTrioInput label="顯示名稱" value={label} onChange={setLabel} />
      <button
        className="btn primary"
        disabled={!dirty || saving}
        onClick={async () => {
          setSaving(true);
          await onSave(label);
          setSaving(false);
        }}
      >
        {saving ? '儲存中…' : '儲存'}
      </button>
    </div>
  );
}

function StatusRow({
  status,
  onSave,
}: {
  status: RecommendationStatusInfo;
  onSave: (label: LocalizedTrio) => Promise<void>;
}) {
  const [label, setLabel] = useState(status.label);
  const dirty = JSON.stringify(label) !== JSON.stringify(status.label);
  const [saving, setSaving] = useState(false);
  return (
    <div className="panel">
      <div className="row" style={{ marginBottom: 8 }}>
        <strong><code>{status.id}</code></strong>
      </div>
      <LocalizedTrioInput label="顯示名稱" value={label} onChange={setLabel} />
      <button
        className="btn primary"
        disabled={!dirty || saving}
        onClick={async () => {
          setSaving(true);
          await onSave(label);
          setSaving(false);
        }}
      >
        {saving ? '儲存中…' : '儲存'}
      </button>
    </div>
  );
}
