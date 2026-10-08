import Link from 'next/link';
import { LoginForm } from './login-form';

export default async function LoginPage({
  searchParams,
}: PageProps<'/login'>) {
  const { next } = await searchParams;

  return (
    <main className="mx-auto w-full max-w-md px-4 py-10 sm:px-5 sm:py-16">
      <Link
        href="/"
        className="text-xs font-semibold tracking-[0.16em] text-accent-ink uppercase"
      >
        ← Back to homepage
      </Link>
      <h1 className="mt-6 font-display text-3xl sm:text-4xl">Sign in</h1>
      <p className="mt-2 mb-8 text-sm text-ink-muted">
        Use your verified TBZ Online customer account.
      </p>
      <LoginForm next={typeof next === 'string' ? next : undefined} />
    </main>
  );
}
