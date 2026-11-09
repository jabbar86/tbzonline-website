'use client';

import Link from 'next/link';
import { useActionState, useState } from 'react';
import { sendContactMessage, type ContactState } from '@/app/actions/contact';
import { Turnstile } from '@/components/turnstile';
import type { CustomerProfile } from '@/lib/types';

const LIMITS = {
  name: 80,
  email: 255,
  phone: 20,
  message: 2000,
};

const initial: ContactState = {};

/**
 * Sends through the API to the store inbox. A signed-in customer is answered
 * at their account email; anyone else gives the email to reply to.
 */
export function ContactForm({ customer }: { customer: CustomerProfile | null }) {
  const guest = !customer;
  // Controlled so a failed send keeps what was typed (a form action resets
  // uncontrolled fields either way); only a successful send empties it.
  const [comment, setComment] = useState('');
  // Same for the contact details, so an error never makes them type again.
  const [details, setDetails] = useState({
    name: customer?.fullName ?? '',
    email: '',
    phone: customer?.phone ?? '',
  });
  const edit = (key: keyof typeof details) => (value: string) =>
    setDetails((current) => ({ ...current, [key]: value }));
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
      {guest ? <input type="hidden" name="guest" value="1" /> : null}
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
        required={guest}
        value={details.name}
        onChange={edit('name')}
      />
      {guest ? (
        <Field
          id="email"
          name="email"
          type="email"
          label="Email"
          autoComplete="email"
          required
          maxLength={LIMITS.email}
          value={details.email}
          onChange={edit('email')}
        />
      ) : null}
      <Field
        id="phone"
        name="phone"
        type="tel"
        label="Phone Number"
        autoComplete="tel"
        maxLength={LIMITS.phone}
        value={details.phone}
        onChange={edit('phone')}
      />
      {customer ? (
        <p className="text-sm text-ink-muted">
          We will reply to <span className="text-ink">{customer.email}</span>.
        </p>
      ) : (
        <p className="text-sm text-ink-muted">
          We will reply to the email you enter. Have an account?{' '}
          <Link rel="nofollow" href="/login?next=/contact" className="text-accent-ink underline">
            Sign in
          </Link>{' '}
          and we will see your orders too.
        </p>
      )}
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
      {/* Guests only: signing up already passed this check. A new one
          after each send, since a token works once. */}
      {guest ? <Turnstile resetKey={state} /> : null}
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
  value,
  onChange,
}: {
  id: string;
  name: string;
  label: string;
  type?: string;
  autoComplete?: string;
  required?: boolean;
  maxLength?: number;
  value: string;
  onChange: (value: string) => void;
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
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 rounded-sm border border-border-subtle bg-white px-3 text-sm font-normal"
      />
    </label>
  );
}
