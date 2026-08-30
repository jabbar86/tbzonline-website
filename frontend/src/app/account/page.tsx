import { apiFetch } from '@/lib/api';
import type { CustomerProfile } from '@/lib/types';
import { ProfileForm } from './profile-form';

export default async function AccountPage() {
  const customer = await apiFetch<CustomerProfile>('/store/auth/me');
  const firstName = customer.fullName.trim().split(/\s+/)[0] || customer.fullName;

  return (
    <section className="border border-border-subtle bg-white p-5 sm:p-8">
      <p className="text-xs font-semibold tracking-[0.16em] text-accent-ink uppercase">
        Profile
      </p>
      <h1 className="mt-2 font-display text-3xl sm:text-4xl">Hello, {firstName}</h1>
      <p className="mt-2 text-sm text-ink-muted">
        Update your name and phone. These details are used at checkout.
      </p>

      <div className="mt-8 max-w-lg">
        <ProfileForm customer={customer} />
      </div>
    </section>
  );
}
