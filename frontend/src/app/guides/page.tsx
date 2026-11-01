import type { Metadata } from 'next';
import Link from 'next/link';
import { GUIDES } from '@/lib/guides';
import { formatDate } from '@/lib/format';

export const metadata: Metadata = {
  title: 'Style guides · TBZ Online',
  description:
    'Guides to Pakistani and ethnic wear: chikankari, choosing fabrics like Roman silk and organza, and festive outfit ideas for Eid and Diwali.',
  alternates: { canonical: '/guides' },
};

export default function GuidesPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-5 sm:py-16">
      <p className="text-xs font-semibold tracking-[0.16em] text-accent-ink uppercase">
        Journal
      </p>
      <h1 className="mt-2 font-display text-3xl sm:text-4xl">Style guides</h1>
      <p className="mt-4 text-sm text-ink-soft">
        Fabrics, embroidery and festive styling, explained simply, with the
        pieces to match.
      </p>

      <ul className="mt-10 flex flex-col divide-y divide-border-subtle border-y border-border-subtle">
        {GUIDES.map((guide) => (
          <li key={guide.slug} className="py-6">
            <Link href={`/guides/${guide.slug}`} className="group block">
              <h2 className="font-display text-xl group-hover:text-accent-ink sm:text-2xl">
                {guide.title}
              </h2>
              <p className="mt-2 text-sm text-ink-soft">{guide.description}</p>
              <p className="mt-3 text-xs font-semibold tracking-[0.14em] text-accent-ink uppercase">
                Read the guide →
              </p>
            </Link>
            <p className="mt-2 text-xs text-ink-muted">
              {formatDate(guide.published)}
            </p>
          </li>
        ))}
      </ul>
    </main>
  );
}
