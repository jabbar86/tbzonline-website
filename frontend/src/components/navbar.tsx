'use client';

import Link from 'next/link';
import { Bell, Heart, Menu, ShoppingBag, User, X } from 'lucide-react';
import { Suspense, useEffect, useRef, useState } from 'react';
import { BrandLogo } from '@/components/brand-logo';
import { StoreSearch } from '@/components/store-search';
import { openCartDrawer, useCart } from '@/lib/cart';

const LINKS = [
  { href: '/', label: 'Home' },
  { href: '/shop', label: 'Shop' },
  { href: '/shop?category=new-drop', label: 'New Drop' },
  { href: '/shop?category=ready-festive-eid-wear', label: 'Eid Wear' },
  { href: '/shop?category=tbz-best-seller-hit-designs', label: 'Best Sellers' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];

export function Navbar({ unread = 0 }: { unread?: number }) {
  const [bump, setBump] = useState(false);
  const { count } = useCart();
  const previousCount = useRef(count);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (count > previousCount.current) {
      setBump(true);
    }
    previousCount.current = count;
  }, [count]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle bg-canvas/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:h-[72px] sm:px-5">
        <div className="flex min-w-0 items-center gap-6">
          <Link href="/" className="flex shrink-0 items-center" aria-label="TBZ Online home">
            <span className="lg:hidden">
              <BrandLogo size={40} eager />
            </span>
            <span className="hidden lg:block">
              <BrandLogo size={48} eager />
            </span>
          </Link>
          <nav className="hidden items-center gap-3.5 text-xs font-semibold tracking-[0.16em] uppercase xl:gap-5 lg:flex">
            {LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-ink-soft hover:text-ink"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center justify-end gap-3 sm:gap-4">
          <Suspense>
            <StoreSearch />
          </Suspense>
          <Link rel="nofollow"
            href="/account/wishlist"
            aria-label="Wishlist"
            className="hidden text-ink-soft hover:text-ink sm:flex"
          >
            <Heart className="size-5" />
          </Link>
          <Link rel="nofollow"
            href="/account/notifications"
            aria-label={
              unread > 0 ? `Notifications, ${unread} unread` : 'Notifications'
            }
            className="relative text-ink-soft hover:text-ink"
          >
            <Bell className="size-5" />
            {unread > 0 ? (
              <span className="absolute -top-2 -right-2 flex size-4 items-center justify-center rounded-full bg-accent-ink text-[10px] text-white">
                {unread > 9 ? '9+' : unread}
              </span>
            ) : null}
          </Link>
          <Link rel="nofollow" href="/account" aria-label="Account" className="text-ink-soft hover:text-ink">
            <User className="size-5" />
          </Link>
          <Link
            href="/cart"
            aria-label="Cart"
            onClick={(event) => {
              // The drawer is the quick view; /cart stays for a new tab.
              if (event.metaKey || event.ctrlKey || event.shiftKey) return;
              event.preventDefault();
              openCartDrawer();
            }}
            className="relative text-ink-soft hover:text-ink"
          >
            <ShoppingBag className="size-5" />
            {count > 0 ? (
              <span
                key={count}
                onAnimationEnd={() => setBump(false)}
                className={`absolute -top-2 -right-2 flex size-4 items-center justify-center rounded-full bg-accent-ink text-[10px] text-white ${
                  bump ? 'badge-pop' : ''
                }`}
              >
                {count}
              </span>
            ) : null}
          </Link>
          <button
            type="button"
            className="flex size-10 items-center justify-center text-ink lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {open ? (
        <nav
          id="mobile-nav"
          className="border-t border-border-subtle bg-canvas px-4 py-4 lg:hidden"
        >
          <div className="flex flex-col gap-1">
            {LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="py-3 text-sm font-semibold tracking-[0.14em] text-ink-soft uppercase"
                onClick={() => setOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <Link rel="nofollow"
              href="/account/wishlist"
              className="py-3 text-sm font-semibold tracking-[0.14em] text-ink-soft uppercase sm:hidden"
              onClick={() => setOpen(false)}
            >
              Wishlist
            </Link>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
