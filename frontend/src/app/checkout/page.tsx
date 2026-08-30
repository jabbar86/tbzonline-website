import { CheckoutForm } from './checkout-form';

export default function CheckoutPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-5 sm:py-12">
      <h1 className="mb-6 font-display text-3xl sm:mb-8 sm:text-4xl">Checkout</h1>
      <CheckoutForm />
    </main>
  );
}
