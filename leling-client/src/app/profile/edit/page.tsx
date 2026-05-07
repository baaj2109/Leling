'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale } from '@/i18n/LocaleProvider';
import { RequireAuth, useAuth } from '@/lib/AuthProvider';
import { api } from '@/lib/api';

export default function EditProfilePage() {
  return (
    <RequireAuth>
      <Inner />
    </RequireAuth>
  );
}

function Inner() {
  const { t } = useLocale();
  const { user, refresh } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({
    name: user?.name ?? '',
    age: user?.age ?? 65,
    phone: user?.phone ?? '',
    familyContact: user?.familyContact ?? '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!user) return null;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await api.updateMe(form);
      await refresh();
      router.push('/profile');
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <div className="page-head">
        <h1>{t('profile.edit.title')}</h1>
      </div>
      <div className="form">
        <form onSubmit={onSubmit}>
          {error && <div className="err">{error}</div>}
          <div className="field">
            <label>{t('auth.name')}</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>
          <div className="field">
            <label>{t('auth.age')}</label>
            <input
              type="number"
              value={form.age}
              onChange={(e) => setForm({ ...form, age: Number(e.target.value) })}
            />
          </div>
          <div className="field">
            <label>{t('auth.phone')}</label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>
          <div className="field">
            <label>{t('auth.familyContact')}</label>
            <input
              value={form.familyContact}
              onChange={(e) => setForm({ ...form, familyContact: e.target.value })}
            />
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? '…' : t('profile.edit.save')}
            </button>
            <button type="button" className="btn-secondary" onClick={() => router.back()}>
              {t('common.cancel')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
