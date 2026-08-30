import type { Metadata } from 'next';
import Link from 'next/link';
import { SizeChartContent } from '@/components/size-chart-content';
import { publicFetch } from '@/lib/api';
import { resolveSizeChart } from '@/lib/size-chart';
import type { ShopSettings } from '@/lib/types';

export const metadata: Metadata = {
  title: 'Size chart · TBZ Online',
  description:
    'TBZ Online size chart — how to measure bust, waist, and hips, and which size to order.',
};

export default async function SizeChartPage() {
  const settings = await publicFetch<ShopSettings>('/store/settings').catch(
    () => null,
  );
  const chart = resolveSizeChart(settings?.sizeChart);

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-5 sm:py-16">
      <p className="text-xs font-semibold tracking-[0.16em] text-accent-ink uppercase">
        Fit
      </p>
      <h1 className="mt-2 font-display text-3xl sm:text-4xl">Size chart</h1>

      <div className="mt-8">
        <SizeChartContent chart={chart} />
      </div>

      <div className="mt-10 flex flex-wrap gap-3 border-t border-border-subtle pt-6">
        <Link
          href="/contact"
          className="inline-flex h-11 items-center bg-ink px-5 text-xs font-semibold tracking-[0.16em] text-white uppercase"
        >
          Ask about sizing
        </Link>
        <Link
          href="/shop"
          className="inline-flex h-11 items-center border border-border-subtle bg-white px-5 text-xs font-semibold tracking-[0.16em] text-ink uppercase"
        >
          Shop
        </Link>
      </div>
    </main>
  );
}
