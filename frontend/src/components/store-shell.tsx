import type { ReactNode } from 'react';
import { Footer } from './footer';
import { Navbar } from './navbar';
import { getShopSettings } from '@/lib/settings';

export async function StoreShell({ children }: { children: ReactNode }) {
  const settings = await getShopSettings();

  const announcementOn = settings?.announcementEnabled !== false;
  const announcement =
    settings?.announcement?.trim() ||
    'Free Shipping on orders above ₹1999';
  const whatsapp =
    settings?.whatsapp ?? settings?.contactPhone ?? '+91 12345 67890';

  return (
    <div className="flex min-h-screen flex-col">
      {announcementOn ? (
        <div className="flex h-9 items-center justify-center bg-ink px-4 text-[10px] tracking-wide text-white/80 sm:h-10 sm:justify-between sm:px-5 sm:text-[11px] md:px-8">
          <span className="truncate">{announcement}</span>
          <span className="hidden md:block">Welcome to TBZ Online Official</span>
          <span className="hidden sm:block">WhatsApp Us: {whatsapp}</span>
        </div>
      ) : null}
      <Navbar />
      <div className="flex-1">{children}</div>
      <Footer settings={settings} />
    </div>
  );
}
