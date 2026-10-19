import Link from 'next/link';
import type { Metadata } from 'next';
import { publicFetch } from '@/lib/api';
import type { PrivacyPolicy, ShopSettings } from '@/lib/types';

export const metadata: Metadata = {
  alternates: { canonical: '/privacy-policy' },
  title: 'Privacy policy · TBZ Online',
  description:
    'How TBZ Online collects, uses, and protects your personal information.',
};

export default async function PrivacyPolicyPage() {
  const settings = await publicFetch<ShopSettings>('/store/settings').catch(
    () => null,
  );

  const policy = settings?.privacyPolicy;

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-5 sm:py-16">
      <p className="text-xs font-semibold tracking-[0.16em] text-accent-ink uppercase">
        Policy
      </p>
      <h1 className="mt-2 font-display text-3xl sm:text-4xl">Privacy policy</h1>
      <p className="mt-4 text-sm text-ink-soft">{intro(policy)}</p>

      <Section title="What we collect">
        <p>{collect(policy)}</p>
      </Section>

      <Section title="How we use it">
        <p>{use(policy)}</p>
      </Section>

      <Section title="When we share it">
        <p>We only share what is needed to run the shop:</p>
        <ul className="mt-2 flex list-disc flex-col gap-1.5 pl-5">
          {sharing(policy).map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </Section>

      <Section title="Cookies and analytics">
        <p>{cookies(policy)}</p>
      </Section>

      <Section title="Your choices">
        <p>{rights(policy)}</p>
      </Section>

      <Section title="How long we keep data">
        <p>{retention(policy)}</p>
      </Section>

      <Section title="Contact">
        <p>{contact(policy)}</p>
      </Section>

      <div className="mt-10 flex flex-wrap gap-3 border-t border-border-subtle pt-6">
        <Link
          href="/faq"
          className="inline-flex h-11 items-center border border-border-subtle bg-white px-5 text-xs font-semibold tracking-[0.16em] text-ink uppercase"
        >
          FAQs
        </Link>
        <Link
          href="/contact"
          className="inline-flex h-11 items-center bg-ink px-5 text-xs font-semibold tracking-[0.16em] text-white uppercase"
        >
          Contact us
        </Link>
      </div>
    </main>
  );
}

/*
 * The API already substitutes defaults for blank fields. These guard the case
 * where the settings request itself failed, so the page is never blank.
 */
const intro = (p?: PrivacyPolicy) =>
  p?.intro ||
  'This policy explains what personal information TBZ Online collects when you use our website, how we use it, and the choices you have. By placing an order or creating an account, you agree to this policy.';

const collect = (p?: PrivacyPolicy) =>
  p?.collect ||
  'We collect the details you give us at checkout or when you create an account — name, email, phone, delivery address, and order history. We also receive payment confirmation from our payment partner (we do not store your full card number). If you contact us, we keep the messages you send so we can help.';

const use = (p?: PrivacyPolicy) =>
  p?.use ||
  'We use this information to fulfil orders, process payments, send order updates, respond to support requests, improve the shop, and meet legal or tax obligations. We do not sell your personal information.';

const sharing = (p?: PrivacyPolicy) =>
  p?.sharing?.length
    ? p.sharing
    : [
        'payment partners, so we can take and confirm payment',
        'shipping and logistics partners, so we can deliver your order',
        'hosting and analytics tools that help us run and improve the website',
        'authorities when the law requires us to',
      ];

const cookies = (p?: PrivacyPolicy) =>
  p?.cookies ||
  'We use essential cookies to keep you signed in and to remember your bag. If Google Analytics is enabled in our settings, it may collect anonymised usage data so we can see which pages are useful. You can block cookies in your browser; the shop may then work with fewer features.';

const rights = (p?: PrivacyPolicy) =>
  p?.rights ||
  'You can update your name, phone, and addresses from your account. To correct other details, close your account, or ask what we hold about you, contact us using the details below. We will respond within a reasonable time.';

const retention = (p?: PrivacyPolicy) =>
  p?.retention ||
  'We keep order and account records for as long as needed to fulfil orders, handle exchanges, and meet tax and accounting rules. Support messages are kept while they remain useful for your request.';

const contact = (p?: PrivacyPolicy) =>
  p?.contact ||
  'For privacy questions, message us on WhatsApp or through Contact us, or email the store address shown on that page.';

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-10">
      <h2 className="font-display text-2xl">{title}</h2>
      <div className="mt-3 text-sm leading-relaxed text-ink-soft">
        {children}
      </div>
    </section>
  );
}
