import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import './globals.css';
import { LocaleProvider } from '@/i18n/LocaleProvider';
import { LOCALES, type Locale } from '@/i18n/dict';
import { CatalogProvider } from '@/lib/CatalogProvider';
import { AuthProvider } from '@/lib/AuthProvider';
import { Shell } from '@/components/Shell';

export const metadata: Metadata = {
  title: '樂齡生活',
  description: 'Senior life concierge — member webapp',
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const stored = cookieStore.get('leling_locale')?.value as Locale | undefined;
  const initialLocale: Locale =
    stored && (LOCALES as readonly string[]).includes(stored) ? stored : 'zh-Hant';

  return (
    <html lang={initialLocale}>
      <body>
        <LocaleProvider initialLocale={initialLocale}>
          <AuthProvider>
            <CatalogProvider>
              <Shell>{children}</Shell>
            </CatalogProvider>
          </AuthProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
