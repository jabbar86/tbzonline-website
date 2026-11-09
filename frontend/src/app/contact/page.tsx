import type { Metadata } from 'next';
import { Mail, MapPin, Phone } from 'lucide-react';
import { WhatsAppIcon } from '@/components/whatsapp-icon';
import { cookies } from 'next/headers';
import Link from 'next/link';
import { apiFetch, publicFetch } from '@/lib/api';
import { SESSION_COOKIE } from '@/lib/session';
import {
  CUSTOMER_CARE_PHONE,
  STORE_ADDRESS,
  STORE_MOBILE,
  WHATSAPP_NUMBER,
  googleMapsEmbedUrl,
  googleMapsUrl,
  whatsappChatUrl,
} from '@/lib/settings';
import type { CustomerProfile, ShopSettings } from '@/lib/types';
import { ContactForm } from './contact-form';

export const metadata: Metadata = {
  alternates: { canonical: '/contact' },
  title: 'Contact us · TBZ Online',
  description:
    'Get in touch with TBZ Online for orders, sizing, and collection questions.',
};

const FALLBACK = {
  email: 'filzatabrez@gmail.com',
  phone: CUSTOMER_CARE_PHONE,
  storeAddress: STORE_ADDRESS,
};

export default async function ContactPage() {
  const settings = await publicFetch<ShopSettings>('/store/settings').catch(
    () => null,
  );

  const email = settings?.contactEmail ?? FALLBACK.email;
  const phone = settings?.contactPhone ?? FALLBACK.phone;
  const storeAddress = settings?.address ?? FALLBACK.storeAddress;
  const whatsappHref = whatsappChatUrl(settings?.whatsapp);

  // Contact is for customers with an account, so replies go somewhere real.
  const signedIn = Boolean((await cookies()).get(SESSION_COOKIE)?.value);
  const customer = signedIn
    ? await apiFetch<CustomerProfile>('/store/auth/me', undefined, {
        authRedirect: false,
      }).catch(() => null)
    : null;

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-5 sm:py-14">
      <p className="mx-auto max-w-2xl text-center text-sm leading-relaxed text-ink-muted">
        We love to hear from you on our customer service, merchandise, website
        or any topics you want to share with us. Your comments and suggestions
        will be appreciated.
      </p>
      <h1 className="mt-6 text-center font-display text-3xl tracking-[0.08em] uppercase sm:text-4xl">
        Get in touch
      </h1>

      <div className="mt-12 grid items-start gap-12 lg:grid-cols-[minmax(0,1.35fr)_minmax(16rem,0.85fr)] lg:gap-16">
        <section>
          <h2 className="text-lg font-semibold">Send us an email</h2>
          <p className="mt-1 text-sm text-ink-muted">
            Ask us anything! We&apos;re here to help.
          </p>
          <div className="mt-6">
            {customer ? (
              <ContactForm customer={customer} />
            ) : (
              <SignInFirst />
            )}
          </div>
        </section>

        <aside className="bg-surface-warm px-6 py-8 sm:px-8">
          <ul className="flex flex-col gap-4 text-sm text-ink-soft">
            <li className="flex items-start gap-3">
              <Phone className="mt-0.5 size-4 shrink-0 text-ink" />
              <span>
                Customer care:{' '}
                <a href={`tel:${phone.replace(/\s/g, '')}`} className="hover:text-ink">
                  {phone}
                </a>
              </span>
            </li>
            <li className="flex items-start gap-3">
              <Phone className="mt-0.5 size-4 shrink-0 text-ink" />
              <span>
                Mobile:{' '}
                <a href={`tel:${STORE_MOBILE.replace(/\s/g, '')}`} className="hover:text-ink">
                  {STORE_MOBILE}
                </a>
              </span>
            </li>
            <li className="flex items-start gap-3">
              <WhatsAppIcon className="mt-0.5 size-4 shrink-0 text-ink" />
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-ink"
              >
                WhatsApp: {WHATSAPP_NUMBER}
              </a>
            </li>
            <li className="flex items-start gap-3">
              <Mail className="mt-0.5 size-4 shrink-0 text-ink" />
              <a href={`mailto:${email}`} className="hover:text-ink">
                {email}
              </a>
            </li>
          </ul>

          <div className="mt-8">
            <h3 className="text-sm font-semibold">Store Address</h3>
            <a
              href={googleMapsUrl(storeAddress)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 flex items-start gap-2 text-sm leading-relaxed text-ink-muted hover:text-ink"
            >
              <MapPin className="mt-0.5 size-4 shrink-0 text-ink" />
              <span>{storeAddress}</span>
            </a>
            <iframe
              title="TBZ Online store location"
              src={googleMapsEmbedUrl(storeAddress)}
              className="mt-4 aspect-[4/3] w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </aside>
      </div>
    </main>
  );
}

function SignInFirst() {
  return (
    <div className="flex flex-col gap-4 border border-border-subtle bg-surface-warm px-5 py-6">
      <p className="text-sm text-ink-soft">
        Please sign in to send us a message, so we can reply to you and see
        your orders. New here? Create an account first; it only takes a minute.
      </p>
      <div className="flex flex-wrap gap-3">
        <Link rel="nofollow"
          href="/login?next=/contact"
          className="inline-flex h-11 items-center bg-ink px-6 text-xs font-semibold tracking-[0.16em] text-white uppercase"
        >
          Sign in
        </Link>
        <Link rel="nofollow"
          href="/register"
          className="inline-flex h-11 items-center border border-border-subtle bg-white px-6 text-xs font-semibold tracking-[0.16em] uppercase"
        >
          Create account
        </Link>
      </div>
      <p className="text-sm text-ink-muted">
        Need help right away? Call or WhatsApp us using the details here.
      </p>
    </div>
  );
}
