'use client';
import { usePathname } from 'next/navigation';
import { TopBar } from './TopBar';
import { Sidebar } from './Sidebar';
import { BottomNav } from './BottomNav';

/**
 * Auth pages get a different shell (no sidebar / bottom nav). This wrapper
 * decides what to render based on the current path.
 */
export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const isAuthRoute = path.startsWith('/login') || path.startsWith('/signup');
  if (isAuthRoute) return <>{children}</>;

  return (
    <div className="app">
      <TopBar />
      <Sidebar />
      <main className="main">{children}</main>
      <BottomNav />
    </div>
  );
}
