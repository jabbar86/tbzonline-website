import { apiFetch } from '@/lib/api';
import type { Address } from '@/lib/types';
import { CheckoutForm } from './checkout-form';

export default async function CheckoutPage() {
  // The address book exists to make checkout faster; it only does that if
  // checkout actually offers what is in it.
  const { rows } = await apiFetch<{ rows: Address[] }>(
    '/store/addresses',
  ).catch(() => ({ rows: [] as Address[] }));

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-5 sm:py-12">
      <h1 className="mb-6 font-display text-3xl sm:mb-8 sm:text-4xl">
        Checkout
      </h1>
      <CheckoutForm addresses={rows} />
    </main>
  );
}
