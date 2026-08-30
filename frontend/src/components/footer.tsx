import Link from 'next/link';
import { BrandLogo } from '@/components/brand-logo';
import { STORE_ADDRESS, whatsappChatUrl } from '@/lib/settings';
import type { ShopSettings } from '@/lib/types';

export function Footer({
  settings,
  signedIn = false,
}: {
  settings?: ShopSettings | null;
  signedIn?: boolean;
}) {
  const email = settings?.contactEmail ?? 'hello@tbzonline.com';
  const whatsappHref = whatsappChatUrl(settings?.whatsapp);
  const address = settings?.address ?? STORE_ADDRESS;
  const storeName = settings?.storeName ?? 'TBZ Online';

  return (
    <footer className="mt-auto border-t border-border-subtle bg-ink text-white">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-4 py-10 sm:px-5 sm:py-14 md:grid-cols-4 md:gap-10">
        <div className="col-span-2 flex flex-col gap-3 md:col-span-1">
          <Link href="/" aria-label={`${storeName} home`}>
            <BrandLogo size={56} />
          </Link>
          <p className="text-sm leading-relaxed text-white/60">
            {settings?.metaDescription ??
              'Timeless Pakistani and ethnic wear, crafted with premium fabrics and made for every occasion.'}
          </p>
          <SocialLinks
            instagramUrl={settings?.instagramUrl}
            facebookUrl={settings?.facebookUrl}
            whatsapp={whatsappHref}
          />
        </div>
        <div>
          <h3 className="mb-4 text-xs font-semibold tracking-[0.18em] uppercase">
            Shop
          </h3>
          <ul className="flex flex-col gap-2 text-sm text-white/70">
            <li>
              <Link href="/shop">All collections</Link>
            </li>
            <li>
              <Link href="/shop?category=top-plazzo-sets">Plazzo sets</Link>
            </li>
            <li>
              <Link href="/shop?category=anarkali-dresses">Anarkali</Link>
            </li>
            <li>
              <Link href="/shop?featured=true">Best sellers</Link>
            </li>
          </ul>
        </div>
        <div>
          <h3 className="mb-4 text-xs font-semibold tracking-[0.18em] uppercase">
            Help
          </h3>
          <ul className="flex flex-col gap-2 text-sm text-white/70">
            {/* Ordered by what someone in the footer is usually after: a
                parcel first, then the terms, then a person. */}
            <li>
              <Link href="/account/orders">Track order</Link>
            </li>
            <li>
              <Link href="/size-chart">Size chart</Link>
            </li>
            <li>
              <Link href="/exchange-policy">Exchange policy</Link>
            </li>
            <li>
              <Link href="/privacy-policy">Privacy policy</Link>
            </li>
            <li>
              <Link href="/faq">FAQs</Link>
            </li>
            <li>
              <Link href="/contact">Contact us</Link>
            </li>
            <li>
              <Link href="/about">About us</Link>
            </li>
            <li>
              {/* Offering "Sign in" to someone already signed in reads as a
                  failure to recognise them. */}
              {signedIn ? (
                <Link href="/account">My account</Link>
              ) : (
                <Link href="/login">Sign in</Link>
              )}
            </li>
          </ul>
        </div>
        <div>
          <h3 className="mb-4 text-xs font-semibold tracking-[0.18em] uppercase">
            Contact
          </h3>
          <p className="text-sm text-white/70">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white"
            >
              WhatsApp
            </a>
          </p>
          <p className="mt-2 text-sm text-white/70">{email}</p>
          <p className="mt-2 text-sm leading-relaxed text-white/70">{address}</p>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-white/40">
        © {new Date().getFullYear()} {storeName}. All rights reserved.
      </div>
    </footer>
  );
}

function SocialLinks({
  instagramUrl,
  facebookUrl,
  whatsapp,
}: {
  instagramUrl?: string | null;
  facebookUrl?: string | null;
  whatsapp?: string | null;
}) {
  const links = [
    instagramUrl
      ? { href: instagramUrl, label: 'Instagram', icon: InstagramIcon }
      : null,
    facebookUrl
      ? { href: facebookUrl, label: 'Facebook', icon: FacebookIcon }
      : null,
    whatsapp
      ? { href: whatsapp, label: 'WhatsApp', icon: WhatsAppIcon }
      : null,
  ].filter((link): link is NonNullable<typeof link> => Boolean(link));

  if (links.length === 0) return null;

  return (
    <ul className="mt-2 flex items-center gap-3">
      {links.map((link) => (
        <li key={link.label}>
          <a
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={link.label}
            className="flex size-9 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            {link.icon()}
          </a>
        </li>
      ))}
    </ul>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="currentColor">
      <path d="M14 9h3V6h-3c-2.2 0-4 1.8-4 4v2H8v3h2v7h3v-7h2.6l.4-3H13v-2c0-.6.4-1 1-1Z" />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="currentColor">
      <path d="M12 3a9 9 0 0 0-7.8 13.4L3 21l4.8-1.2A9 9 0 1 0 12 3Zm0 16.2a7.2 7.2 0 0 1-3.7-1l-.3-.2-2.8.7.8-2.7-.2-.3A7.2 7.2 0 1 1 12 19.2Zm4-5.3c-.2-.1-1.3-.6-1.5-.7s-.3-.1-.5.1-.6.7-.7.8-.3.2-.5.1a5.8 5.8 0 0 1-1.7-1 6.3 6.3 0 0 1-1.2-1.5c-.1-.2 0-.3.1-.4l.3-.4.1-.2c0-.1 0-.3 0-.4s-.5-1.1-.6-1.5-.4-.3-.5-.3h-.4c-.2 0-.4.1-.6.3s-.7.7-.7 1.8.8 2.1.9 2.2 1.5 2.4 3.7 3.3a12 12 0 0 0 1.2.4 2.9 2.9 0 0 0 1.3.1c.4-.1 1.3-.5 1.5-1.1s.2-1 .1-1.1-.2-.2-.4-.3Z" />
    </svg>
  );
}
