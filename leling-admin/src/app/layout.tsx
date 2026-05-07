import type { Metadata } from 'next';
import './globals.css';
import { Sidebar } from '@/components/Sidebar';
import { CatalogProvider } from '@/lib/CatalogProvider';

export const metadata: Metadata = {
  title: '樂齡生活 — 管理後台',
  description: '管理員後台 (Next.js)',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-Hant">
      <body>
        <CatalogProvider>
          <div className="layout">
            <Sidebar />
            <main className="main">{children}</main>
          </div>
        </CatalogProvider>
      </body>
    </html>
  );
}
