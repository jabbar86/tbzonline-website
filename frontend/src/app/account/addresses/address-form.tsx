'use client';

import { useActionState, useState } from 'react';
import { createAddress, type AddressState } from '@/app/actions/account';
import { AddressFields, EMPTY_ADDRESS } from '@/components/address-fields';

const initial: AddressState = {};

export function AddressForm() {
  const [state, action, pending] = useActionState(createAddress, initial);
  const [draft, setDraft] = useState(EMPTY_ADDRESS);

  return (
    <form action={action} className="mt-6 flex max-w-lg flex-col gap-5">
      <AddressFields value={draft} onChange={setDraft} />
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
