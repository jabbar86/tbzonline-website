'use client';

import { useActionState } from 'react';
import { createAddress, type AddressState } from '@/app/actions/account';

const initial: AddressState = {};

export function AddressForm() {
  const [state, action, pending] = useActionState(createAddress, initial);

  return (
    <form action={action} className="mt-6 grid max-w-lg gap-4">
      <Field name="fullName" label="Full name" required />
      <Field name="phone" label="Phone" required />
      <Field name="line1" label="Address" required />
      <Field name="line2" label="Apartment (optional)" />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field name="city" label="City" required />
        <Field name="state" label="State" required />
      </div>
      <Field name="pincode" label="Pincode" required />
      <label className="flex items-center gap-2 text-sm text-ink-soft">
        <input type="checkbox" name="isDefault" /> Default address
      </label>
      {state.error ? (
        <p className="text-sm text-red-700">{state.error}</p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="h-12 bg-ink text-xs font-semibold tracking-[0.16em] text-white uppercase disabled:opacity-60"
      >
        {pending ? 'Saving…' : 'Save address'}
      </button>
    </form>
  );
}

function Field({
  name,
  label,
  required,
}: {
  name: string;
  label: string;
  required?: boolean;
}) {
  return (
    <label className="flex flex-col gap-2 text-xs font-semibold uppercase">
      {label}
      <input
        name={name}
        required={required}
        className="h-11 border border-border-subtle bg-white px-3 text-sm font-normal normal-case"
      />
    </label>
  );
}
