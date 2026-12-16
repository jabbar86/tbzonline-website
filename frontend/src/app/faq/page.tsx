import Link from 'next/link';
import type { Metadata } from 'next';
import { publicFetch } from '@/lib/api';
import type { FaqItem, ShopSettings } from '@/lib/types';

export const metadata: Metadata = {
  alternates: { canonical: '/faq' },
  title: 'FAQs · TBZ Online',
  description:
    'Answers about shipping, exchanges, sizing, and orders from TBZ Online.',
};

const DEFAULT_ITEMS: FaqItem[] = [
  {
    id: 'faq-shipping',
    question: 'How long does shipping take?',
    answer:
      'Orders are dispatched within 2–3 working days of being placed (Monday to Saturday, excluding public holidays). You will get the tracking ID by email once your order is dispatched. Delivery across India typically takes 3–7 working days after dispatch, depending on your pincode.',
  },
  {
    id: 'faq-free-shipping',
    question: 'Do you offer free shipping?',
    answer:
      'Yes — every order ships free within India, whatever its value. Pay online (UPI, cards and netbanking), or choose cash on delivery for an extra ₹150 COD charge per piece (₹300 for two), paid online to confirm the order; the order amount is then paid in cash when it arrives.',
  },
  {
    id: 'faq-cancel',
    question: 'Can I cancel my order or get a refund?',
    answer:
      'No. Once an order is placed it cannot be cancelled, cash on delivery included, and we do not offer refunds: the ₹150-per-piece COD charge paid online is non-refundable too. Please check the size, colour and delivery address before you pay. If a piece arrives with a manufacturing defect, we will exchange it as set out on the Exchange policy page.',
  },
  {
    id: 'faq-exchange',
    question: 'Can I exchange or return an order?',
    answer:
      'We accept exchanges for manufacturing defects within the window shown on the Exchange policy page. An unboxing video is required. We do not offer returns for change of mind or sizing when the size delivered matches what you ordered.',
  },
  {
    id: 'faq-track',
    question: 'How do I track my order?',
    answer:
      'Sign in and open My orders. Once your parcel ships, tracking details appear on that order. You can also message us on WhatsApp with your order number.',
  },
  {
    id: 'faq-size',
    question: 'How do I choose a size?',
    answer:
      'Each product lists the sizes still in stock. If you are between sizes, size up for a more relaxed fit, or message us on WhatsApp with your usual size and the piece you want — we are happy to advise.',
  },
  {
    id: 'faq-contact',
    question: 'How can I contact you?',
    answer:
      'Reach us on WhatsApp, email, or the Contact us form. We reply on working days and can help with orders, sizing, and exchanges.',
  },
];

export default async function FaqPage() {
  const settings = await publicFetch<ShopSettings>('/store/settings').catch(
    () => null,
  );

  const items =
    settings?.faq?.items?.length && settings.faq.items.length > 0
      ? settings.faq.items
      : DEFAULT_ITEMS;

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-5 sm:py-16">
      <p className="text-xs font-semibold tracking-[0.16em] text-accent-ink uppercase">
        Help
      </p>
      <h1 className="mt-2 font-display text-3xl sm:text-4xl">
        Frequently asked questions
      </h1>
      <p className="mt-4 text-sm text-ink-soft">
        Shipping, exchanges, sizing, and orders — answered in one place. Still
        stuck?{' '}
        <Link href="/contact" className="text-accent-ink underline">
          Contact us
        </Link>
        .
      </p>

      <div className="mt-10 divide-y divide-border-subtle border-y border-border-subtle">
        {items.map((item) => (
          <details key={item.id} className="group py-4">
            <summary className="cursor-pointer list-none font-display text-xl text-ink marker:content-none [&::-webkit-details-marker]:hidden">
              <span className="flex items-start justify-between gap-4">
                <span>{item.question}</span>
                <span
                  aria-hidden
                  className="mt-1 shrink-0 text-ink-muted transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </span>
            </summary>
            <p className="mt-3 pr-8 text-sm leading-relaxed text-ink-soft">
              {item.answer}
            </p>
          </details>
        ))}
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link
          href="/exchange-policy"
          className="inline-flex h-11 items-center border border-border-subtle bg-white px-5 text-xs font-semibold tracking-[0.16em] text-ink uppercase"
        >
          Exchange policy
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
