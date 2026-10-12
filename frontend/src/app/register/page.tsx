import Link from 'next/link';
import { RegisterForm } from './register-form';

export default async function RegisterPage({
  searchParams,
}: PageProps<'/register'>) {
  // Order emails to guests link here with their email filled in.
  const { email } = await searchParams;
  const defaultEmail = typeof email === 'string' ? email.slice(0, 255) : '';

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
      <p className="-mt-6 mb-8 text-sm text-ink-muted">
        Ordered before without an account? Sign up with the same email and
        those orders appear in your account.
      </p>
      <RegisterForm defaultEmail={defaultEmail} />
    </main>
  );
}
