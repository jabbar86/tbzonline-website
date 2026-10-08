'use client';

import { useActionState, useState } from 'react';
import { sendContactMessage, type ContactState } from '@/app/actions/contact';
import type { CustomerProfile } from '@/lib/types';

const LIMITS = {
  name: 80,
  phone: 20,
  message: 2000,
};

const initial: ContactState = {};

/** Sends through the API to the store inbox; replies go to the account email. */
export function ContactForm({ customer }: { customer: CustomerProfile }) {
  // Controlled so a failed send keeps what was typed (a form action resets
  // uncontrolled fields either way); only a successful send empties it.
  const [comment, setComment] = useState('');
  const [state, action, pending] = useActionState(
    async (prev: ContactState, formData: FormData) => {
      const result = await sendContactMessage(prev, formData);
      if (result.message) setComment('');
      return result;
    },
    initial,
  );

  return (
    <form action={action} className="flex flex-col gap-5">
      {state.message ? (
        <p
          className="border border-border-subtle bg-surface-warm px-4 py-3 text-sm text-ink-soft"
          role="status"
        >
          Message sent. {state.message}
        </p>
      ) : null}
      <Field
        id="name"
        name="name"
        label="Name"
        autoComplete="name"
        maxLength={LIMITS.name}
        defaultValue={customer.fullName}
      />
      <Field
        id="phone"
        name="phone"
        type="tel"
        label="Phone Number"
        autoComplete="tel"
        maxLength={LIMITS.phone}
        defaultValue={customer.phone ?? ''}
      />
      <p className="text-sm text-ink-muted">
        We will reply to <span className="text-ink">{customer.email}</span>.
      </p>
      <label className="flex flex-col gap-1.5 text-sm text-ink">
        <span>
          Comment <span className="text-red-600">*</span>
        </span>
        <textarea
          id="message"
          name="message"
          required
          rows={6}
          minLength={10}
          maxLength={LIMITS.message}
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          className="rounded-sm border border-border-subtle bg-white px-3 py-2.5 text-sm font-normal"
        />
      </label>
      {state.error ? (
        <p className="text-sm text-red-700" role="alert">
          {state.error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="h-11 w-fit bg-ink px-8 text-xs font-semibold tracking-[0.16em] text-white uppercase disabled:opacity-60"
      >
        {pending ? 'Sending…' : 'Send'}
      </button>
    </form>
  );
}

function Field({
  id,
  name,
  label,
  type = 'text',
  autoComplete,
  required,
  maxLength,
  defaultValue,
}: {
  id: string;
  name: string;
  label: string;
  type?: string;
  autoComplete?: string;
  required?: boolean;
  maxLength?: number;
  defaultValue?: string;
}) {
  return (
    <label className="flex flex-col gap-1.5 text-sm text-ink">
      <span>
        {label}
        {required ? <span className="text-red-600"> *</span> : null}
      </span>
      <input
        id={id}
        name={name}
        type={type}
        autoComplete={autoComplete}
        required={required}
        maxLength={maxLength}
        defaultValue={defaultValue}
        className="h-11 rounded-sm border border-border-subtle bg-white px-3 text-sm font-normal"
      />
    </label>
  );
}
