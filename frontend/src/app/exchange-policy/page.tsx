import Link from 'next/link';
import type { Metadata } from 'next';
import { EXCHANGE_WINDOW_DAYS } from '@/lib/settings';

export const metadata: Metadata = {
  title: 'Exchange policy · TBZ Online',
  description:
    'Exchanges are accepted within 7 days of delivery for manufacturing defects, with an unboxing video.',
};

export default function ExchangePolicyPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-5 sm:py-16">
      <p className="text-xs font-semibold tracking-[0.16em] text-accent-ink uppercase">
        Policy
      </p>
      <h1 className="mt-2 font-display text-3xl sm:text-4xl">
        Exchange policy
      </h1>
      <p className="mt-4 text-sm text-ink-soft">
        We exchange pieces with a manufacturing defect within{' '}
        {EXCHANGE_WINDOW_DAYS} days of delivery. Please read the conditions
        below before requesting one — an unboxing video is required, and we
        cannot make an exception to that.
      </p>

      <Section title={`The ${EXCHANGE_WINDOW_DAYS}-day window`}>
        <p>
          The window opens the day your order is marked <strong>delivered</strong>{' '}
          and closes {EXCHANGE_WINDOW_DAYS} days later. You can see the exact
          date on the order itself under{' '}
          <Link href="/account/orders" className="text-accent-ink underline">
            My orders
          </Link>
          . Requests raised after it closes cannot be accepted.
        </p>
      </Section>

      <Section title="Manufacturing defects only">
        <p>
          An exchange covers a fault in how the piece was made — a broken or
          missing stone, an open seam, a stitching fault, damaged fabric, or the
          wrong item sent.
        </p>
        <p className="mt-3">It does not cover:</p>
        <ul className="mt-2 flex list-disc flex-col gap-1.5 pl-5">
          <li>a change of mind, or the piece not suiting you</li>
          <li>fit or sizing, where the size delivered matches the size ordered</li>
          <li>
            slight variation in colour or finish between the photograph and the
            piece, which is normal in hand-finished garments
          </li>
          <li>damage from wear, washing, alteration, or storage after delivery</li>
        </ul>
      </Section>

      <Section title="What you receive">
        <p>
          The <strong>same piece, in the same design and the same size</strong>.
          An exchange is a replacement, not a substitution — we do not swap to a
          different design, size, or colour, and an exchange is not a refund.
        </p>
        <p className="mt-3">
          If that piece is no longer in stock in your size, we will contact you
          to agree what happens next.
        </p>
      </Section>

      <Section title="The unboxing video is required">
        <p>
          Record one continuous video that starts with the{' '}
          <strong>sealed parcel</strong>, shows the shipping label clearly, and
          runs without cuts until the piece is fully unwrapped and visible.
        </p>
        <p className="mt-3">
          This is what lets us tell a manufacturing fault from transit damage or
          a handling issue, so we cannot process an exchange without it. Please
          film every parcel as you open it — the video cannot be recreated
          afterwards, and a request without one will be declined.
        </p>
      </Section>

      <Section title="How to raise one">
        <ol className="flex list-decimal flex-col gap-2 pl-5">
          <li>
            Message us on WhatsApp or through{' '}
            <Link href="/contact" className="text-accent-ink underline">
              Contact us
            </Link>{' '}
            within {EXCHANGE_WINDOW_DAYS} days of delivery.
          </li>
          <li>Send your order number and the unboxing video.</li>
          <li>Describe the defect, with close-up photographs if you can.</li>
          <li>
            We review every request individually and reply with a decision. If it
            is approved, we arrange the pickup and send the replacement.
          </li>
        </ol>
        <p className="mt-3">
          Keep the piece unworn and unwashed, with its tags and packaging
          intact, until the request is decided.
        </p>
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
