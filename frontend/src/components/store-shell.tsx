import type { ReactNode } from 'react';
import { CartDrawer } from './cart-drawer';
import { Footer } from './footer';
import { RouteProgress } from './route-progress';
import { Navbar } from './navbar';
import { cookies } from 'next/headers';
import { SESSION_COOKIE } from '@/lib/session';
import { getNotifications } from '@/app/actions/notifications';
import { getShopSettings, whatsappChatUrl } from '@/lib/settings';

export async function StoreShell({ children }: { children: ReactNode }) {
  // Both resolve to nothing for a signed-out visitor, so the header renders
  // the same either way.
  const [settings, notifications, jar] = await Promise.all([
    getShopSettings(),
    getNotifications(),
    cookies(),
  ]);

  const signedIn = Boolean(jar.get(SESSION_COOKIE)?.value);

  const announcementOn = settings?.announcementEnabled !== false;
  const announcement =
    settings?.announcement?.trim() ||
    (settings?.shippingFee === 0
      ? 'Free Shipping on all prepaid orders'
      : `Free Shipping on orders above ₹${settings?.freeShippingAbove ?? 1999}`);
  const whatsappHref = whatsappChatUrl(settings?.whatsapp);

  return (
    // data-signed-in tells the cart where to keep the bag (lib/cart.ts).
    <div
      className="flex min-h-screen flex-col"
      data-signed-in={signedIn ? 'yes' : 'no'}
    >
      <RouteProgress />
      {announcementOn ? (
        <div className="flex h-9 items-center justify-center bg-ink px-4 text-[10px] tracking-wide text-white/80 sm:h-10 sm:justify-between sm:px-5 sm:text-[11px] md:px-8">
          <span className="truncate">{announcement}</span>
          <span className="hidden md:block">Welcome to TBZ Online Official</span>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden hover:text-white sm:block"
          >
            WhatsApp Us
          </a>
        </div>
      ) : null}
      <Navbar unread={notifications.unread} />
      <div className="flex-1">{children}</div>
      <Footer settings={settings} signedIn={signedIn} />
      <CartDrawer
        shippingFee={settings?.shippingFee ?? 99}
        freeShippingAbove={settings?.freeShippingAbove ?? 1999}
      />
    </div>
  );
}
