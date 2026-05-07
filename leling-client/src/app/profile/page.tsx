'use client';
import Link from 'next/link';
import { useLocale } from '@/i18n/LocaleProvider';
import { useCatalog } from '@/lib/CatalogProvider';
import { LOCALES, LOCALE_NAME, type Locale } from '@/i18n/dict';
import { RequireAuth, useAuth } from '@/lib/AuthProvider';

export default function ProfilePage() {
  return (
    <RequireAuth>
      <Inner />
    </RequireAuth>
  );
}

function Inner() {
  const { t, locale, setLocale } = useLocale();
  const { tierLabel } = useCatalog();
  const { user, logout } = useAuth();
  if (!user) return null;
  const initial = (user.name ?? user.email).slice(0, 1);

  return (
    <div>
      <div className="page-head">
        <h1>{t('profile.title')}</h1>
      </div>

      <div className="profile-grid">
        <div>
          <div className="profile-head" style={{ marginBottom: 14 }}>
            <div className="avatar-big">{initial}</div>
            <h2>{user.name}</h2>
            <span className="tier">{tierLabel(user.tier)}</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <Link href="/profile/edit" className="btn-secondary">
              ✏️ {t('profile.edit')}
            </Link>
            <Link href="/wallet" className="btn-secondary">
              💳 {t('wallet.title')}
            </Link>
            <Link href="/orders" className="btn-secondary">
              📋 {t('orders.title')}
            </Link>
            <button type="button" className="btn-secondary" onClick={logout}>
              {t('auth.logout')}
            </button>
          </div>
        </div>

        <div>
          <div className="section">
            <h2 style={{ marginBottom: 10 }}>{t('profile.title')}</h2>
            <div className="profile-list">
              <div className="item">
                <span className="label">{t('auth.email')}</span>
                <span className="value">{user.email}</span>
              </div>
              <div className="item">
                <span className="label">{t('profile.age')}</span>
                <span className="value">{t('profile.years_old', { n: user.age })}</span>
              </div>
              <div className="item">
                <span className="label">{t('profile.phone')}</span>
                <span className="value">{user.phone || '—'}</span>
              </div>
              <div className="item">
                <span className="label">{t('profile.family')}</span>
                <span className="value">{user.familyContact || '—'}</span>
              </div>
              <div className="item">
                <span className="label">{t('profile.expires')}</span>
                <span className="value">{user.yearlyFeeExpiresAt}</span>
              </div>
            </div>
          </div>

          <div className="section">
            <h2 style={{ marginBottom: 10 }}>{t('profile.language')}</h2>
            <div className="profile-list">
              {LOCALES.map((l) => (
                <button
                  key={l}
                  type="button"
                  className="item"
                  style={{ width: '100%', background: 'transparent', border: 0, cursor: 'pointer', borderBottom: '1px solid var(--border)' }}
                  onClick={() => setLocale(l as Locale)}
                >
                  <span className="label" style={{ fontSize: 16, color: 'var(--text-primary)' }}>
                    {LOCALE_NAME[l]}
                  </span>
                  <span className="value" style={{ color: 'var(--brand)' }}>
                    {locale === l ? '✓' : ''}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
