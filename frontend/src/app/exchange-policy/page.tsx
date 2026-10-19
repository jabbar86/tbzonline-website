import Link from 'next/link';
import type { Metadata } from 'next';
import { publicFetch } from '@/lib/api';
import { EXCHANGE_WINDOW_DAYS } from '@/lib/settings';
import type { ExchangePolicy, ShopSettings } from '@/lib/types';

export const metadata: Metadata = {
  alternates: { canonical: '/exchange-policy' },
  title: 'Exchange policy · TBZ Online',
  description:
    'Exchanges are accepted within a few days of delivery for manufacturing defects, with an unboxing video.',
};

export default async function ExchangePolicyPage() {
  const settings = await publicFetch<ShopSettings>('/store/settings').catch(
    () => null,
  );

  const policy = settings?.exchangePolicy;
  const days = policy?.windowDays ?? EXCHANGE_WINDOW_DAYS;

  // `{days}` lets the wording stay a sentence in the admin textarea instead of
  // being split around a number the editor cannot see.
  const fill = (text: string) => text.replaceAll('{days}', String(days));

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-5 sm:py-16">
      <p className="text-xs font-semibold tracking-[0.16em] text-accent-ink uppercase">
        Policy
      </p>
      <h1 className="mt-2 font-display text-3xl sm:text-4xl">
        Exchange policy
      </h1>
      <p className="mt-4 text-sm text-ink-soft">{fill(intro(policy))}</p>

      <Section title={`The ${days}-day window`}>
        <p>
          The window opens the day your order is marked{' '}
          <strong>delivered</strong> and closes {days} days later. You can see
          the exact date on the order itself under{' '}
          <Link href="/account/orders" className="text-accent-ink underline">
            My orders
          </Link>
          . Requests raised after it closes cannot be accepted.
        </p>
      </Section>

      <Section title="Manufacturing defects only">
        <p>{fill(covered(policy))}</p>
        <p className="mt-3">It does not cover:</p>
        <ul className="mt-2 flex list-disc flex-col gap-1.5 pl-5">
          {notCovered(policy).map((line) => (
            <li key={line}>{fill(line)}</li>
          ))}
        </ul>
      </Section>

      <Section title="What you receive">
        <p>{fill(replacement(policy))}</p>
      </Section>

      <Section title="The unboxing video is required">
        <p>{fill(video(policy))}</p>
      </Section>

      <Section title="How to raise one">
        <ol className="flex list-decimal flex-col gap-2 pl-5">
          {howTo(policy).map((line) => (
            <li key={line}>{fill(line)}</li>
          ))}
        </ol>
        <p className="mt-3">{fill(keepIntact(policy))}</p>
      </Section>

      <div className="mt-10 border-t border-border-subtle pt-6">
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
 * where the settings request itself failed, so the policy is never a blank
 * page — a customer looking for it needs an answer, not an empty section.
 */
const intro = (p?: ExchangePolicy) =>
  p?.intro ||
  'We exchange pieces with a manufacturing defect within {days} days of delivery. Please read the conditions below before requesting one — an unboxing video is required, and we cannot make an exception to that.';

const covered = (p?: ExchangePolicy) =>
  p?.covered ||
  'An exchange covers a fault in how the piece was made — a broken or missing stone, an open seam, a stitching fault, damaged fabric, or the wrong item sent.';

const notCovered = (p?: ExchangePolicy) =>
  p?.notCovered?.length
    ? p.notCovered
    : [
        'a change of mind, or the piece not suiting you',
        'fit or sizing, where the size delivered matches the size ordered',
        'slight variation in colour or finish between the photograph and the piece, which is normal in hand-finished garments',
        'damage from wear, washing, alteration, or storage after delivery',
      ];

const replacement = (p?: ExchangePolicy) =>
  p?.replacement ||
  'The same piece, in the same design and the same size. An exchange is a replacement, not a substitution — we do not swap to a different design, size, or colour, and an exchange is not a refund.';

const video = (p?: ExchangePolicy) =>
  p?.video ||
  'Record one continuous video that starts with the sealed parcel, shows the shipping label clearly, and runs without cuts until the piece is fully unwrapped and visible. We cannot process an exchange without it.';

const howTo = (p?: ExchangePolicy) =>
  p?.howTo?.length
    ? p.howTo
    : [
        'Message us on WhatsApp or through Contact us within {days} days of delivery.',
        'Send your order number and the unboxing video.',
        'Describe the defect, with close-up photographs if you can.',
        'We review every request individually and reply with a decision.',
      ];

const keepIntact = (p?: ExchangePolicy) =>
  p?.keepIntact ||
  'Keep the piece unworn and unwashed, with its tags and packaging intact, until the request is decided.';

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
