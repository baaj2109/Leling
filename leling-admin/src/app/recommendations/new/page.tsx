'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

export default function NewRecommendationPage() {
  const router = useRouter();
  const [weekOf, setWeekOf] = useState(new Date().toISOString().slice(0, 10));
  const [plannerName, setPlannerName] = useState('李規劃師');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const rec = await api.createRecommendation({
        weekOf,
        plannerName,
        status: 'pending_confirmation',
        items: [],
      });
      router.push(`/recommendations/${encodeURIComponent(rec.id)}`);
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <h2>新增建議清單</h2>
      <form onSubmit={onSubmit}>
        <div className="panel">
          <label className="field">
            <span>服務週次 (YYYY-MM-DD)</span>
            <input value={weekOf} onChange={(e) => setWeekOf(e.target.value)} />
          </label>
          <label className="field">
            <span>規劃師姓名</span>
            <input value={plannerName} onChange={(e) => setPlannerName(e.target.value)} />
          </label>
        </div>
        {error && <div className="error">{error}</div>}
        <div className="row">
          <button type="submit" className="btn primary" disabled={submitting}>
            {submitting ? '建立中…' : '建立並開始勾選項目'}
          </button>
          <button type="button" className="btn" onClick={() => router.push('/recommendations')}>
            取消
          </button>
        </div>
      </form>
    </div>
  );
}
