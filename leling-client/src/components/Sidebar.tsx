'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLocale } from '@/i18n/LocaleProvider';

const items = [
  { href: '/', key: 'nav.home', icon: '🏠' },
  { href: '/services', key: 'nav.market', icon: '🛍️' },
  { href: '/collections', key: 'nav.collections', icon: '✨' },
  { href: '/events', key: 'nav.events', icon: '🎉' },
  { href: '/recommendation', key: 'nav.recommendation', icon: '✅' },
];
const account = [
  { href: '/orders', key: 'nav.orders', icon: '📋' },
  { href: '/wallet', key: 'nav.wallet', icon: '💳' },
  { href: '/profile', key: 'nav.profile', icon: '👤' },
];

export function Sidebar() {
  const path = usePathname();
  const { t } = useLocale();
  const isActive = (href: string) =>
    href === '/' ? path === '/' : path.startsWith(href);
  return (
    <aside className="sidebar side">
      <nav>
        <div className="group">{t('nav.group.browse')}</div>
        {items.map((it) => (
          <Link
            key={it.href}
            href={it.href}
            className={isActive(it.href) ? 'active' : ''}
          >
            <span className="icon" aria-hidden>
              {it.icon}
            </span>
            <span>{t(it.key)}</span>
          </Link>
        ))}
        <div className="group">{t('nav.group.account')}</div>
        {account.map((it) => (
          <Link
            key={it.href}
            href={it.href}
            className={isActive(it.href) ? 'active' : ''}
          >
            <span className="icon" aria-hidden>
              {it.icon}
            </span>
            <span>{t(it.key)}</span>
          </Link>
        ))}
      </nav>
    </aside>
  );
}
