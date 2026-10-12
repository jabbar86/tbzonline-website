'use client';

import { useEffect, useRef, useState } from 'react';
import { lookupPincode } from '@/app/actions/pincode';
import { INDIAN_STATES, matchState } from '@/lib/india';

export type AddressDraft = {
  fullName: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  pincode: string;
};

export const EMPTY_ADDRESS: AddressDraft = {
  fullName: '',
  phone: '',
  line1: '',
  line2: '',
  city: '',
  state: '',
  pincode: '',
};

const inputClass =
  'h-11 w-full border border-border-subtle bg-white px-3 text-sm text-ink outline-none placeholder:text-ink-muted/60 focus:border-ink';

/**
 * The delivery address fields, shared by checkout and the address book.
 * First and last name are collected separately but stored as one fullName,
 * and a 6-digit PIN code fills in the state and the city (unless the
 * customer typed a city of their own).
 */
export function AddressFields({
  value,
  onChange,
}: {
  value: AddressDraft;
  onChange: (next: AddressDraft) => void;
}) {
  const [first, setFirst] = useState(() => splitName(value.fullName)[0]);
  const [last, setLast] = useState(() => splitName(value.fullName)[1]);
  const [pinNote, setPinNote] = useState<string | null>(null);
  // The city the last PIN lookup filled in: a new PIN may replace that one,
  // but never a city the customer typed themselves.
  const autoCity = useRef<string | null>(null);
  // The PIN lookup finishes later; it must merge into the draft as it is
  // then, not as it was when the customer typed the last digit.
  const latest = useRef(value);
  useEffect(() => {
    latest.current = value;
  }, [value]);

  const set = (key: keyof AddressDraft, next: string) => {
    latest.current = { ...latest.current, [key]: next };
    onChange(latest.current);
  };

  const setName = (nextFirst: string, nextLast: string) => {
    setFirst(nextFirst);
    setLast(nextLast);
    set('fullName', `${nextFirst.trim()} ${nextLast.trim()}`.trim());
  };

  const onPincode = async (raw: string) => {
    const pincode = raw.replace(/\D/g, '').slice(0, 6);
    set('pincode', pincode);
    setPinNote(null);
    if (pincode.length !== 6) return;

    const found = await lookupPincode(pincode);
    // The customer may have kept typing while the lookup ran.
    if (latest.current.pincode !== pincode) return;
    if (found.status === 'unavailable') return;
    if (found.status === 'not_found') {
      setPinNote('We could not find this PIN code. Please check it.');
      return;
    }

    latest.current = {
      ...latest.current,
      state: found.state ?? latest.current.state,
      city:
        !latest.current.city.trim() || latest.current.city === autoCity.current
          ? found.city
          : latest.current.city,
    };
    autoCity.current = latest.current.city;
    onChange(latest.current);
  };

  // A saved state spelled differently still shows as selected.
  const selectedState = matchState(value.state) ?? value.state;

  return (
    <div className="flex flex-col gap-5">
      <input type="hidden" name="fullName" value={value.fullName} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Labelled label="First name" htmlFor="address-first">
          <input
            id="address-first"
            required
            autoComplete="given-name"
            value={first}
            onChange={(event) => setName(event.target.value, last)}
            className={inputClass}
          />
        </Labelled>
        <Labelled label="Last name" htmlFor="address-last">
          <input
            id="address-last"
            required
            autoComplete="family-name"
            value={last}
            onChange={(event) => setName(first, event.target.value)}
            className={inputClass}
          />
        </Labelled>
      </div>

      <Labelled label="Country / Region" htmlFor="address-country">
        <select
          id="address-country"
          name="country"
          value="India"
          onChange={() => undefined}
          className={inputClass}
        >
          <option value="India">India</option>
        </select>
      </Labelled>

      <Labelled label="Street address" htmlFor="address-line1">
        <div className="flex flex-col gap-3">
          <input
            id="address-line1"
            name="line1"
            required
            maxLength={200}
            autoComplete="address-line1"
            placeholder="House number and street name"
            value={value.line1}
            onChange={(event) => set('line1', event.target.value)}
            className={inputClass}
          />
          <input
            name="line2"
            maxLength={200}
            autoComplete="address-line2"
            aria-label="Apartment, suite, landmark (optional)"
            placeholder="Apartment, suite, landmark (optional)"
            value={value.line2}
            onChange={(event) => set('line2', event.target.value)}
            className={inputClass}
          />
        </div>
      </Labelled>

      <Labelled label="Town / City" htmlFor="address-city">
        <input
          id="address-city"
          name="city"
          required
          maxLength={100}
          autoComplete="address-level2"
          value={value.city}
          onChange={(event) => set('city', event.target.value)}
          className={inputClass}
        />
      </Labelled>

      <Labelled label="State" htmlFor="address-state">
        <select
          id="address-state"
          name="state"
          required
          autoComplete="address-level1"
          value={selectedState}
          onChange={(event) => set('state', event.target.value)}
          className={inputClass}
        >
          <option value="" disabled>
            Select a state
          </option>
          {selectedState && !INDIAN_STATES.includes(selectedState) ? (
            <option value={selectedState}>{selectedState}</option>
          ) : null}
          {INDIAN_STATES.map((state) => (
            <option key={state} value={state}>
              {state}
            </option>
          ))}
        </select>
      </Labelled>

      <Labelled label="PIN Code" htmlFor="address-pincode">
        <input
          id="address-pincode"
          name="pincode"
          required
          inputMode="numeric"
          pattern="[1-9][0-9]{5}"
          title="6-digit PIN code"
          autoComplete="postal-code"
          value={value.pincode}
          onChange={(event) => void onPincode(event.target.value)}
          className={inputClass}
        />
        {pinNote ? (
          <p className="text-xs text-red-700">{pinNote}</p>
        ) : null}
      </Labelled>

      <Labelled label="Phone" htmlFor="address-phone">
        <input
          id="address-phone"
          name="phone"
          type="tel"
          required
          autoComplete="tel"
          placeholder="+91"
          value={value.phone}
          onChange={(event) => set('phone', event.target.value)}
          className={inputClass}
        />
      </Labelled>
    </div>
  );
}

function Labelled({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={htmlFor} className="text-sm text-ink">
        {label} <span className="text-red-600">*</span>
      </label>
      {children}
    </div>
  );
}

function splitName(fullName: string): [string, string] {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length <= 1) return [parts[0] ?? '', ''];
  return [parts.slice(0, -1).join(' '), parts[parts.length - 1]];
}
