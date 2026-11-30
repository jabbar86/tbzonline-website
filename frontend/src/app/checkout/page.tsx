import { cookies } from 'next/headers';
import { apiFetch } from '@/lib/api';
import { SESSION_COOKIE } from '@/lib/session';
import { getShopSettings } from '@/lib/settings';
import type { Address } from '@/lib/types';
import { CheckoutForm } from './checkout-form';

export default async function CheckoutPage() {
  // The address book exists to make checkout faster; it only does that if
  // checkout actually offers what is in it.
  // Signed out is fine: that is a guest checkout, with no address book.
  const signedIn = Boolean((await cookies()).get(SESSION_COOKIE)?.value);
  const [addresses, settings] = await Promise.all([
    signedIn
      ? apiFetch<{ rows: Address[] }>('/store/addresses', undefined, {
          authRedirect: false,
        }).catch(() => ({ rows: [] as Address[] }))
      : Promise.resolve({ rows: [] as Address[] }),
    getShopSettings(),
  ]);

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-5 sm:py-12">
      <h1 className="mb-6 font-display text-3xl sm:mb-8 sm:text-4xl">
        Checkout
      </h1>
      <CheckoutForm
        addresses={addresses.rows}
        shippingFee={settings?.shippingFee ?? 99}
        freeShippingAbove={settings?.freeShippingAbove ?? 1999}
        // COD charge per piece.
        codAdvance={settings?.codAdvance ?? 150}
        codEnabled={settings?.codEnabled === true}
        guest={!signedIn}
      />
    </main>
  );
}
