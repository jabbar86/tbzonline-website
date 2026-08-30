import { apiFetch } from '@/lib/api';
import type { CustomerProfile } from '@/lib/types';
import { AccountNav } from './account-nav';

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const customer = await apiFetch<CustomerProfile>('/store/auth/me');

  return (
    <main className="mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:px-5 sm:py-12 lg:grid-cols-[260px_1fr] lg:gap-8">
      <AccountNav fullName={customer.fullName} email={customer.email} />
      <div>{children}</div>
    </main>
  );
}
