'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useLocale } from '@/i18n/LocaleProvider';
import { useAuth } from '@/lib/AuthProvider';
import { APIError } from '@/lib/api';

export default function SignupPage() {
  const { t } = useLocale();
  const { signup } = useAuth();
  const router = useRouter();

  const [form, setForm] = useState({
    email: '',
    password: '',
    name: '',
    age: 65,
    phone: '',
    familyContact: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await signup(form);
      router.replace('/');
    } catch (e) {
      if (e instanceof APIError && e.status === 409) {
        setError(t('auth.error.exists'));
      } else {
        setError((e as Error).message);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-shell">
      <aside className="auth-side">
        <h1>{t('auth.welcome.title')}</h1>
        <p>{t('auth.welcome.body')}</p>
      </aside>
      <section className="auth-form">
        <div className="form" style={{ width: '100%' }}>
          <h2>{t('auth.signup.title')}</h2>
          <form onSubmit={onSubmit}>
            {error && <div className="err">{error}</div>}
            <div className="field">
              <label>{t('auth.email')}</label>
              <input
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>
            <div className="field">
              <label>{t('auth.password')}</label>
              <input
                type="password"
                autoComplete="new-password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                minLength={6}
                required
              />
            </div>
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
                onChange={(e) =>
                  setForm({ ...form, familyContact: e.target.value })
                }
              />
            </div>
            <button type="submit" className="btn-primary full" disabled={submitting}>
              {submitting ? '…' : t('auth.signup')}
            </button>
            <p className="help">
              {t('auth.have.account')} <Link href="/login">{t('auth.login')}</Link>
            </p>
          </form>
        </div>
      </section>
    </div>
  );
}
