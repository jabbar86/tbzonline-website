'use client';

import { useActionState } from 'react';
import { updateProfile, type ProfileState } from '@/app/actions/account';
import type { CustomerProfile } from '@/lib/types';

const initial: ProfileState = {};

export function ProfileForm({ customer }: { customer: CustomerProfile }) {
  const [state, action, pending] = useActionState(updateProfile, initial);

  return (
    <form action={action} className="grid gap-5" noValidate>
      <Field
        id="email"
        name="email"
        type="email"
        label="Email"
        defaultValue={customer.email}
        readOnly
        hint="Email cannot be changed."
      />
      <Field
        id="fullName"
        name="fullName"
        label="Full name"
        defaultValue={customer.fullName}
        required
        autoComplete="name"
        error={state.fieldErrors?.fullName}
      />
      <Field
        id="phone"
        name="phone"
        type="tel"
        label="Phone"
        defaultValue={customer.phone ?? ''}
        autoComplete="tel"
        error={state.fieldErrors?.phone}
      />

      {state.error ? (
        <p className="text-sm text-red-700" role="alert">
          {state.error}
        </p>
      ) : null}
      {state.message ? (
        <p className="text-sm text-accent-ink" role="status">
          {state.message}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="h-12 w-full bg-ink text-xs font-semibold tracking-[0.16em] text-white uppercase disabled:opacity-60 sm:w-auto sm:px-10"
      >
        {pending ? 'Saving…' : 'Save changes'}
      </button>
    </form>
  );
}

function Field({
  id,
  name,
  label,
  type = 'text',
  defaultValue,
  required,
  readOnly,
  autoComplete,
  hint,
  error,
}: {
  id: string;
  name: string;
  label: string;
  type?: string;
  defaultValue?: string;
  required?: boolean;
  readOnly?: boolean;
  autoComplete?: string;
  hint?: string;
  error?: string;
}) {
  return (
    <label className="flex flex-col gap-2 text-xs font-semibold tracking-wide uppercase">
      {label}
      <input
        id={id}
        name={name}
        type={type}
        defaultValue={defaultValue}
        required={required}
        readOnly={readOnly}
        autoComplete={autoComplete}
        className={`h-11 border px-3 text-sm font-normal normal-case ${
          readOnly
            ? 'cursor-not-allowed border-border-subtle bg-surface-warm text-ink-muted'
            : 'border-border-subtle bg-white'
        }`}
      />
      {error ? <span className="font-normal normal-case text-red-700">{error}</span> : null}
      {hint && !error ? (
        <span className="font-normal normal-case text-ink-muted">{hint}</span>
      ) : null}
    </label>
  );
}
