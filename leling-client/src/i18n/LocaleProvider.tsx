'use client';
import { createContext, useContext, useEffect, useState } from 'react';
import { LOCALES, dicts, format, type Locale } from './dict';
import type { LocalizedTrio } from '@/lib/types';

const COOKIE = 'leling_locale';

type Ctx = {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
  pick: (trio?: LocalizedTrio) => string;
};

const LocaleCtx = createContext<Ctx | null>(null);

function readCookie(): Locale {
  if (typeof document === 'undefined') return 'zh-Hant';
  const m = document.cookie.match(new RegExp(`(?:^|; )${COOKIE}=([^;]+)`));
  const v = m?.[1] as Locale | undefined;
  return v && (LOCALES as readonly string[]).includes(v) ? v : 'zh-Hant';
}

export function LocaleProvider({
  initialLocale = 'zh-Hant',
  children,
}: {
  initialLocale?: Locale;
  children: React.ReactNode;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  useEffect(() => {
    setLocaleState(readCookie());
  }, []);

  function setLocale(l: Locale) {
    document.cookie = `${COOKIE}=${l}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
    setLocaleState(l);
    document.documentElement.lang = l;
  }

  const d = dicts[locale];
  function t(key: string, vars?: Record<string, string | number>): string {
    const tpl = d[key] ?? key;
    return vars ? format(tpl, vars) : tpl;
  }
  function pick(trio?: LocalizedTrio): string {
    if (!trio) return '';
    return trio[locale] ?? trio['zh-Hant'] ?? '';
  }

  return (
    <LocaleCtx.Provider value={{ locale, setLocale, t, pick }}>
      {children}
    </LocaleCtx.Provider>
  );
}

export function useLocale(): Ctx {
  const v = useContext(LocaleCtx);
  if (!v) throw new Error('useLocale must be inside LocaleProvider');
  return v;
}
