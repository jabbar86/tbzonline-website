import Link from 'next/link';
import { RegisterForm } from './register-form';

export default function RegisterPage() {
  return (
    <main className="mx-auto w-full max-w-md px-4 py-10 sm:px-5 sm:py-16">
      <Link
        href="/"
        className="text-xs font-semibold tracking-[0.16em] text-accent-ink uppercase"
      >
        ← Back to homepage
      </Link>
      <h1 className="mt-6 font-display text-3xl sm:text-4xl">Create an account</h1>
      <p className="mt-2 mb-8 text-sm text-ink-muted">
        We will email a verification link. Confirm it, then sign in to shop
        and checkout.
      </p>
      <RegisterForm />
    </main>
  );
}
