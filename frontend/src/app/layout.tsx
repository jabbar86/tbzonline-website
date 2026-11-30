import type { Metadata, Viewport } from 'next';
import { Inter, Playfair_Display } from 'next/font/google';
import { Analytics } from '@/components/analytics';
import { StoreShell } from '@/components/store-shell';
import { PendingReviewPrompt } from '@/components/review-invite';
import { getShopSettings } from '@/lib/settings';
import './globals.css';

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
});

const playfair = Playfair_Display({
  variable: '--font-playfair',
  subsets: ['latin'],
});

const FALLBACK_TITLE = 'TBZ Online';
const FALLBACK_DESCRIPTION =
  'Timeless Pakistani and ethnic wear from TBZ Online.';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getShopSettings();

  return {
    // Canonical and share links resolve against the live domain.
    metadataBase: new URL('https://tbzonline.com'),
    title: settings?.metaTitle || FALLBACK_TITLE,
    description: settings?.metaDescription || FALLBACK_DESCRIPTION,
    openGraph: {
      siteName: 'TBZ Online',
      type: 'website',
      locale: 'en_IN',
    },
    icons: {
      icon: [
        { url: '/favicon.ico', sizes: '48x48' },
        { url: '/favicon.png', type: 'image/png', sizes: '180x180' },
      ],
      apple: [{ url: '/apple-icon.png', sizes: '180x180' }],
    },
  };
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default async function RootLayout({ children }: LayoutProps<'/'>) {
  const settings = await getShopSettings();

  return (
    <html
      lang="en"
      className={`${inter.variable} ${playfair.variable} h-full antialiased`}
    >
      <body className="min-h-full font-sans">
        <Analytics id={settings?.googleAnalyticsId} />
        <StoreShell>{children}</StoreShell>
        <PendingReviewPrompt />
      </body>
    </html>
  );
}
