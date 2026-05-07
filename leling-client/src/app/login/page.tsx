'use client';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { useLocale } from '@/i18n/LocaleProvider';
import { useAuth } from '@/lib/AuthProvider';
import { APIError } from '@/lib/api';

export default function LoginPage() {
  const { t } = useLocale();
  const { login } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get('next') ?? '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await login(email, password);
      router.replace(next);
    } catch (e) {
      if (e instanceof APIError && e.status === 401) {
        setError(t('auth.error.invalid'));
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
          <h2>{t('auth.login.title')}</h2>
          <form onSubmit={onSubmit}>
            {error && <div className="err">{error}</div>}
            <div className="field">
              <label>{t('auth.email')}</label>
              <input
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label>{t('auth.password')}</label>
              <input
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn-primary full" disabled={submitting}>
              {submitting ? '…' : t('auth.login')}
            </button>
            <p className="help">
              {t('auth.no.account')}{' '}
              <Link href="/signup">{t('auth.signup')}</Link>
            </p>
            <p className="help" style={{ fontSize: 12 }}>
              {t('auth.demo.hint')}
            </p>
          </form>
        </div>
      </section>
    </div>
  );
}
