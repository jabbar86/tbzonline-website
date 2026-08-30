'use client';

import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ShopBanner, ShopBannerSlide } from '@/lib/types';

export function PromoBanner({ banner }: { banner: ShopBanner }) {
  const slides = banner.enabled ? (banner.slides ?? []) : [];
  if (slides.length === 0) return null;

  return (
    <section>
      {slides.length === 1 ? (
        <Slide slide={slides[0]} />
      ) : (
        <PromoCarousel slides={slides} />
      )}
    </section>
  );
}

function PromoCarousel({ slides }: { slides: ShopBannerSlide[] }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % slides.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  const previous = () =>
    setIndex((current) => (current - 1 + slides.length) % slides.length);
  const next = () => setIndex((current) => (current + 1) % slides.length);

  return (
    <div className="relative">
      <Slide slide={slides[index]} />

      <button
        type="button"
        aria-label="Previous banner"
        className="absolute top-1/2 left-3 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-ink shadow-sm"
        onClick={previous}
      >
        <ChevronLeft className="size-5" />
      </button>
      <button
        type="button"
        aria-label="Next banner"
        className="absolute top-1/2 right-3 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-ink shadow-sm"
        onClick={next}
      >
        <ChevronRight className="size-5" />
      </button>

      <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
        {slides.map((slide, slideIndex) => (
          <button
            key={`${slide.imageUrl}-${slideIndex}`}
            type="button"
            aria-label={`Show banner ${slideIndex + 1}`}
            aria-current={slideIndex === index}
            className={`size-2 rounded-full ${
              slideIndex === index ? 'bg-white' : 'bg-white/50'
            }`}
            onClick={() => setIndex(slideIndex)}
          />
        ))}
      </div>
    </div>
  );
}

function Slide({ slide }: { slide: ShopBannerSlide }) {
  const href = safeHref(slide.linkUrl);
  const hasCopy = Boolean(slide.headline || slide.subtext);

  return (
    <Link href={href} className="relative block overflow-hidden bg-surface-warm">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={slide.imageUrl}
        alt={slide.headline || 'Sale banner'}
        className="max-h-[420px] w-full object-cover sm:max-h-[480px]"
      />
      {hasCopy ? (
        <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/55 to-transparent px-4 py-6 sm:px-8 sm:py-10">
          {slide.headline ? (
            <h2 className="font-display text-2xl text-white sm:text-4xl">
              {slide.headline}
            </h2>
          ) : null}
          {slide.subtext ? (
            <p className="mt-2 max-w-xl text-sm text-white/85">{slide.subtext}</p>
          ) : null}
          <span className="mt-4 inline-flex h-10 w-fit items-center bg-white px-5 text-xs font-semibold tracking-[0.16em] text-ink uppercase">
            {slide.linkLabel || 'Shop now'}
          </span>
        </div>
      ) : null}
    </Link>
  );
}

function safeHref(url: string | null | undefined): string {
  const value = url?.trim() ?? '';
  if (value.startsWith('/') && !value.startsWith('//')) return value;

  try {
    const parsed = new URL(value);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return value;
    }
  } catch {
    // fall through
  }

  return '/shop';
}
