import { apiFetch } from '@/lib/api';
import type { Address } from '@/lib/types';
import { AddressForm } from './address-form';

export default async function AddressesPage() {
  const { rows } = await apiFetch<{ rows: Address[] }>('/store/addresses');

  return (
    <section className="flex flex-col gap-6">
      <div className="border border-border-subtle bg-white p-5 sm:p-8">
        <p className="text-xs font-semibold tracking-[0.16em] text-accent-ink uppercase">
          Delivery
        </p>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl">Address book</h1>
        <p className="mt-2 text-sm text-ink-muted">
          Saved addresses for faster checkout.
        </p>

        {rows.length === 0 ? (
          <div className="mt-8 border border-dashed border-border-subtle bg-canvas px-5 py-10 text-center">
            <p className="text-sm text-ink-muted">No addresses saved yet.</p>
          </div>
        ) : (
          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {rows.map((address) => (
              <li
                key={address.id}
                className="border border-border-subtle bg-canvas p-5 text-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="font-semibold">{address.fullName}</p>
                  {address.isDefault ? (
                    <span className="text-[10px] font-semibold tracking-[0.14em] text-accent-ink uppercase">
                      Default
                    </span>
                  ) : null}
                </div>
                <p className="mt-2 text-ink-muted">
                  {address.line1}
                  {address.line2 ? `, ${address.line2}` : ''}
                </p>
                <p className="text-ink-muted">
                  {address.city}, {address.state} {address.pincode}
                </p>
                {address.phone ? (
                  <p className="mt-2 text-ink-soft">{address.phone}</p>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="border border-border-subtle bg-white p-5 sm:p-8">
        <h2 className="font-display text-2xl">Add address</h2>
        <AddressForm />
      </div>
    </section>
  );
}
