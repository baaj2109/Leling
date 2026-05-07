'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const items = [
  { href: '/services', label: '服務管理' },
  { href: '/collections', label: '特集管理' },
  { href: '/events', label: '活動管理' },
  { href: '/users', label: '會員管理' },
  { href: '/recommendations', label: '建議清單' },
  { href: '/catalog', label: '系統選單' },
];

export function Sidebar() {
  const path = usePathname();
  return (
    <aside className="sidebar">
      <h1>樂齡生活 後台</h1>
      <nav>
        {items.map((it) => {
          const active = path === it.href || path.startsWith(it.href + '/');
          return (
            <Link
              key={it.href}
              href={it.href}
              className={active ? 'active' : ''}
            >
              {it.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
