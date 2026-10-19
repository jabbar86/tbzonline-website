import type { Metadata } from 'next';
import Link from 'next/link';
import { HERO_IMAGE } from '@/lib/home-lookbook';
import { getShopSettings } from '@/lib/settings';
import { Photo } from '@/components/photo';

export const metadata: Metadata = {
  alternates: { canonical: '/about' },
  title: 'About us · TBZ Online',
  description:
    'TBZ Online designs timeless Pakistani and ethnic wear in premium fabrics for every occasion.',
};

const VALUES = [
  {
    title: 'Premium fabrics',
    text: 'Lawn cotton, velvet, chiffon, and silk — chosen for drape, comfort, and finish.',
  },
  {
    title: 'Occasion ready',
    text: 'From easy daily wear to party suits and festive Eid ensembles.',
  },
  {
    title: 'Thoughtful fit',
    text: 'Cuts and stitching made to feel elegant the moment you wear them.',
  },
];

export default async function AboutPage() {
  const settings = await getShopSettings();

  return (
    <main>
      <section className="border-b border-border-subtle bg-surface-warm">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-5 sm:py-16 lg:grid-cols-2 lg:items-center lg:gap-12">
          <div>
            <p className="text-xs tracking-[0.18em] text-accent-ink uppercase">
              Our story
            </p>
            <h1 className="mt-2 font-display text-3xl sm:text-5xl">
              About TBZ Online
            </h1>
            <p className="mt-5 max-w-xl text-sm leading-relaxed text-ink-muted sm:text-base">
              TBZ Online is a destination for timeless Pakistani and ethnic wear.
              We design pieces that feel special for Eid, weddings, and everyday
              elegance — crafted with premium fabrics and careful finishing.
            </p>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden bg-canvas lg:aspect-[5/4]">
            <Photo
              src={settings?.heroImage || HERO_IMAGE}
              alt="TBZ festive ethnic wear"
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
              style={{ objectPosition: settings?.heroFocus ?? undefined }}
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-5 sm:py-16">
        <h2 className="font-display text-2xl sm:text-3xl">What we make</h2>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-muted">
          Our collections include New Drop, ready-to-wear daily wear and party
          suits, festive Eid wear, a cotton collection available unstitched or
          stitched, and our best-selling hit designs.
        </p>
        <div className="mt-10 grid gap-6 sm:grid-cols-3">
          {VALUES.map((item) => (
            <div key={item.title} className="border-t border-border-subtle pt-4">
              <h3 className="text-xs font-semibold tracking-[0.14em] uppercase">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                {item.text}
              </p>
            </div>
          ))}
        </div>
        <Link
          href="/shop"
          className="mt-10 inline-flex h-12 items-center bg-ink px-8 text-xs font-semibold tracking-[0.18em] text-white uppercase"
        >
          Shop collections
        </Link>
      </section>
    </main>
  );
}
