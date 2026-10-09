'use client';

import Script from 'next/script';
import { usePathname } from 'next/navigation';

/** Pages whose URL carries a reset or verification token, kept out of GA. */
const PRIVATE_PATHS = ['/login/reset', '/login/verify'];

export function Analytics({ id }: { id: string | null | undefined }) {
  const pathname = usePathname();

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
