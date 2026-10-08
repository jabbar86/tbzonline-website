'use client';

import { useActionState } from 'react';
import { sendContactMessage, type ContactState } from '@/app/actions/contact';
import { Turnstile } from '@/components/turnstile';

const LIMITS = {
  name: 80,
  email: 254,
  phone: 20,
  message: 2000,
};

const initial: ContactState = {};

/** Sends through the API to the store inbox; no mail app needed. */
export function ContactForm() {
  const [state, action, pending] = useActionState(sendContactMessage, initial);

  if (state.message) {
    return (
      <p
        className="border border-border-subtle bg-surface-warm px-4 py-5 text-sm text-ink-soft"
        role="status"
      >
        {state.message}
      </p>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-5">
      <Field
        id="name"
        name="name"
        label="Name"
        autoComplete="name"
        maxLength={LIMITS.name}
      />
      <Field
        id="phone"
        name="phone"
        type="tel"
        label="Phone Number"
        autoComplete="tel"
        maxLength={LIMITS.phone}
      />
      <Field
        id="email"
        name="email"
        type="email"
        label="Email"
        autoComplete="email"
        required
        maxLength={LIMITS.email}
      />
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
          className="rounded-sm border border-border-subtle bg-white px-3 py-2.5 text-sm font-normal"
        />
      </label>
      <Turnstile resetKey={state} />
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
}: {
  id: string;
  name: string;
  label: string;
  type?: string;
  autoComplete?: string;
  required?: boolean;
  maxLength?: number;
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
        className="h-11 rounded-sm border border-border-subtle bg-white px-3 text-sm font-normal"
      />
    </label>
  );
}
