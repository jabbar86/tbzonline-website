'use server';

import { matchState } from '@/lib/india';

type PostOffice = { District?: string; State?: string };

/** City (district) and state for an Indian PIN code, from India Post. */
export async function lookupPincode(
  pincode: string,
): Promise<{ city: string; state: string | null } | null> {
  if (!/^[1-9][0-9]{5}$/.test(pincode)) return null;

  try {
    const response = await fetch(
      `https://api.postalpincode.in/pincode/${pincode}`,
      { signal: AbortSignal.timeout(5000), next: { revalidate: 60 * 60 * 24 * 30 } },
    );
    if (!response.ok) return null;

    const [result] = (await response.json()) as {
      Status?: string;
      PostOffice?: PostOffice[] | null;
    }[];
    const office = result?.Status === 'Success' ? result.PostOffice?.[0] : null;
    if (!office?.District) return null;

    return { city: office.District, state: matchState(office.State) };
  } catch {
    return null;
  }
}
