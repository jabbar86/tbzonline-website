import Script from 'next/script';

export function Analytics({ id }: { id: string | null | undefined }) {
  if (!id || (!/^(G|GT)-[A-Z0-9]+$/i.test(id) && !/^UA-\d+-\d+$/i.test(id))) {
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
