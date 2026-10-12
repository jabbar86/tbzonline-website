'use server';

import { matchState } from '@/lib/india';

type PostOffice = { District?: string; State?: string };

export type PincodeLookup =
  | { status: 'found'; city: string; state: string | null }
  /** India Post says no such PIN code: worth telling the customer. */
  | { status: 'not_found' }
  /** India Post did not answer: say nothing, they can type city and state. */
  | { status: 'unavailable' };

/** City (district) and state for an Indian PIN code, from India Post. */
export async function lookupPincode(pincode: string): Promise<PincodeLookup> {
  if (!/^[1-9][0-9]{5}$/.test(pincode)) return { status: 'not_found' };

  try {
    const response = await fetch(
      `https://api.postalpincode.in/pincode/${pincode}`,
      { signal: AbortSignal.timeout(5000), next: { revalidate: 60 * 60 * 24 * 30 } },
    );
    if (!response.ok) return { status: 'unavailable' };

    const [result] = (await response.json()) as {
      Status?: string;
      PostOffice?: PostOffice[] | null;
    }[];
    const office = result?.Status === 'Success' ? result.PostOffice?.[0] : null;
    if (!office?.District) return { status: 'not_found' };

    return {
      status: 'found',
      city: office.District,
      state: matchState(office.State),
    };
  } catch {
    // Timed out or unreachable: the service is down, not the PIN code wrong.
    return { status: 'unavailable' };
  }
}
