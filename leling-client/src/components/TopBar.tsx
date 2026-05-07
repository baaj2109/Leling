'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useLocale } from '@/i18n/LocaleProvider';
import { LOCALES, LOCALE_NAME, type Locale } from '@/i18n/dict';
import { useAuth } from '@/lib/AuthProvider';

export function TopBar() {
  const { t, locale, setLocale } = useLocale();
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (!ref.current) return;
      if (!ref.current.contains(e.target as Node)) setOpen(false);
    }
    if (open) document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, [open]);

  const initial = (user?.name ?? user?.email ?? '?').slice(0, 1);

  return (
    <header className="header">
      <Link href="/" className="logo" style={{ color: 'inherit' }}>
        <span className="dot" aria-hidden />
        {t('app.name')}
      </Link>
      <div className="spacer" />
      <select
        className="lang"
        value={locale}
        onChange={(e) => setLocale(e.target.value as Locale)}
        aria-label="language"
      >
        {LOCALES.map((l) => (
          <option key={l} value={l}>
            {LOCALE_NAME[l]}
          </option>
        ))}
      </select>
      {user ? (
        <div className="menu-wrap" ref={ref}>
          <button className="user-chip" onClick={() => setOpen((v) => !v)}>
            <span className="avatar">{initial}</span>
            <span>{user.name}</span>
          </button>
          {open && (
            <div className="menu" role="menu">
              <Link href="/profile" onClick={() => setOpen(false)}>
                {t('nav.profile')}
              </Link>
              <Link href="/orders" onClick={() => setOpen(false)}>
                {t('nav.orders')}
              </Link>
              <Link href="/wallet" onClick={() => setOpen(false)}>
                {t('nav.wallet')}
              </Link>
              <button
                onClick={() => {
                  setOpen(false);
                  logout();
                }}
              >
                {t('auth.logout')}
              </button>
            </div>
          )}
        </div>
      ) : (
        <Link href="/login" className="login-btn">
          {t('auth.login')}
        </Link>
      )}
    </header>
  );
}
