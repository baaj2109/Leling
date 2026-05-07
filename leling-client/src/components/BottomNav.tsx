'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLocale } from '@/i18n/LocaleProvider';

const items: { href: string; key: string; icon: string }[] = [
  { href: '/', key: 'nav.home', icon: '🏠' },
  { href: '/services', key: 'nav.market', icon: '🛍️' },
  { href: '/events', key: 'nav.events', icon: '🎉' },
  { href: '/orders', key: 'nav.orders', icon: '📋' },
  { href: '/profile', key: 'nav.profile', icon: '👤' },
];

export function BottomNav() {
  const path = usePathname();
  const { t } = useLocale();
  return (
    <nav className="bottom-nav">
      {items.map((it) => {
        const active = it.href === '/' ? path === '/' : path.startsWith(it.href);
        return (
          <Link key={it.href} href={it.href} className={active ? 'active' : ''}>
            <span className="icon" aria-hidden>
              {it.icon}
            </span>
            <span>{t(it.key)}</span>
          </Link>
        );
      })}
    </nav>
  );
}
