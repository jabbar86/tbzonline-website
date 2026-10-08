'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { logout } from '@/app/actions/auth';
import { writeCart } from '@/lib/cart';

const LINKS = [
  { href: '/account', label: 'Profile' },
  { href: '/account/orders', label: 'My orders' },
  { href: '/account/notifications', label: 'Notifications' },
  { href: '/account/addresses', label: 'Address book' },
  { href: '/account/wishlist', label: 'Wishlist' },
];

export function AccountNav({
  fullName,
  email,
}: {
  fullName: string;
  email: string;
}) {
  const pathname = usePathname();
  const mark = initials(fullName);

  return (
    <aside className="lg:sticky lg:top-28">
      <div className="border border-border-subtle bg-white p-5">
        <div className="flex items-center gap-3">
          <div className="flex size-12 shrink-0 items-center justify-center bg-surface-warm font-display text-lg text-accent-ink">
            {mark}
          </div>
          <div className="min-w-0">
            <p className="truncate font-display text-lg">{fullName}</p>
            <p className="truncate text-xs text-ink-muted">{email}</p>
          </div>
        </div>

        <nav className="mt-6 flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible">
          {LINKS.map((link) => {
            const active =
              link.href === '/account'
                ? pathname === '/account'
                : pathname.startsWith(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`shrink-0 border-b-2 px-1 py-2 text-sm lg:border-b-0 lg:border-l-2 lg:px-3 ${
                  active
                    ? 'border-accent-ink font-medium text-ink'
                    : 'border-transparent text-ink-muted hover:text-ink'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* The bag lives in this browser, not the account, so signing out
            empties it; otherwise the next person here sees it. */}
        <form
          action={logout}
          onSubmit={() => writeCart([])}
          className="mt-6 border-t border-border-subtle pt-4"
        >
          <button
            type="submit"
            className="text-xs font-semibold tracking-[0.16em] text-accent-ink uppercase"
          >
            Sign out
          </button>
        </form>
      </div>
    </aside>
  );
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'T';
  return parts
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join('');
}
