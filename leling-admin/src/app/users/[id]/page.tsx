'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useCatalog } from '@/lib/CatalogProvider';
import { type MemberTier, type User } from '@/lib/types';

export default function EditUserPage() {
  const { tiers } = useCatalog();
  const params = useParams<{ id: string }>();
  const id = decodeURIComponent(params.id);
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.getUser(id).then(setUser).catch((e) => setError((e as Error).message));
  }, [id]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSubmitting(true);
    setError(null);
    try {
      await api.updateUser(user.id, user);
      router.push('/users');
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  if (error && !user) return <div className="error">{error}</div>;
  if (!user) return <div className="empty">載入中…</div>;

  return (
    <div>
      <h2>編輯會員</h2>
      <form onSubmit={onSubmit}>
        <div className="panel">
          <div className="row" style={{ gap: 16 }}>
            <label className="field" style={{ flex: 1 }}>
              <span>ID</span>
              <input value={user.id} disabled />
            </label>
            <label className="field" style={{ flex: 1 }}>
              <span>姓名</span>
              <input value={user.name} onChange={(e) => setUser({ ...user, name: e.target.value })} />
            </label>
            <label className="field" style={{ width: 120 }}>
              <span>年齡</span>
              <input
                type="number"
                value={user.age}
                onChange={(e) => setUser({ ...user, age: Number(e.target.value) })}
              />
            </label>
          </div>
          <div className="row" style={{ gap: 16 }}>
            <label className="field" style={{ flex: 1 }}>
              <span>聯絡電話</span>
              <input value={user.phone} onChange={(e) => setUser({ ...user, phone: e.target.value })} />
            </label>
            <label className="field" style={{ flex: 1 }}>
              <span>家屬聯絡人</span>
              <input
                value={user.familyContact}
                onChange={(e) => setUser({ ...user, familyContact: e.target.value })}
              />
            </label>
          </div>
          <div className="row" style={{ gap: 16 }}>
            <label className="field" style={{ width: 200 }}>
              <span>會員等級</span>
              <select
                value={user.tier}
                onChange={(e) => setUser({ ...user, tier: e.target.value as MemberTier })}
              >
                {tiers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label['zh-Hant']}
                  </option>
                ))}
              </select>
            </label>
            <label className="field" style={{ width: 220 }}>
              <span>錢包餘額 (NT$)</span>
              <input
                type="number"
                value={user.walletBalance}
                onChange={(e) =>
                  setUser({ ...user, walletBalance: Number(e.target.value) })
                }
              />
            </label>
            <label className="field" style={{ flex: 1 }}>
              <span>年費到期日 (YYYY-MM-DD)</span>
              <input
                value={user.yearlyFeeExpiresAt}
                onChange={(e) =>
                  setUser({ ...user, yearlyFeeExpiresAt: e.target.value })
                }
              />
            </label>
          </div>
        </div>

        {error && <div className="error">{error}</div>}

        <div className="row">
          <button type="submit" className="btn primary" disabled={submitting}>
            {submitting ? '儲存中…' : '儲存變更'}
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => router.push('/users')}
            disabled={submitting}
          >
            取消
          </button>
        </div>
      </form>
    </div>
  );
}
