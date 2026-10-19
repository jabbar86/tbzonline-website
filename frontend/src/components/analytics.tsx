'use client';

import Script from 'next/script';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { track } from '@/lib/analytics';

/** Pages whose URL carries a reset or verification token, kept out of GA. */
const PRIVATE_PATHS = ['/login/reset', '/login/verify'];

export function Analytics({ id }: { id: string | null | undefined }) {
  const pathname = usePathname();

  // Signing in ends in a server redirect, so the form never hears back;
  // the page's signed-in marker (store shell) flipping to yes is the login.
  useEffect(() => {
    const now =
      document.querySelector('[data-signed-in]')?.getAttribute('data-signed-in') ??
      'no';
    try {
      const before = window.sessionStorage.getItem('tbz_ga_signed_in');
      window.sessionStorage.setItem('tbz_ga_signed_in', now);
      if (before === 'no' && now === 'yes') track('login', { method: 'email' });
    } catch {
      // No storage: no login event, nothing else lost.
    }
  }, [pathname]);

  // Taps on WhatsApp, phone and email links: how shoppers get in touch.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.('a[href]');
      const href = link?.getAttribute('href') ?? '';
      const method = /wa\.me|whatsapp/i.test(href)
        ? 'WhatsApp'
        : href.startsWith('tel:')
          ? 'Phone'
          : href.startsWith('mailto:')
            ? 'Email'
            : null;
      if (method) track('contact', { method, link_url: href });
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  if (!id || (!/^(G|GT)-[A-Z0-9]+$/i.test(id) && !/^UA-\d+-\d+$/i.test(id))) {
    return null;
  }
  if (
    PRIVATE_PATHS.some(
      (path) => pathname === path || pathname.startsWith(`${path}/`),
    )
  ) {
    return null;
  }

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`}
        strategy="afterInteractive"
      />
      <Script id="tbz-ga" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${id}');`}
      </Script>
    </>
  );
}
