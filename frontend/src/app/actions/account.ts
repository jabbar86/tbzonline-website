'use server';

import { revalidatePath } from 'next/cache';
import { ApiError, apiFetch } from '@/lib/api';
import { isValidPhone } from '@/lib/password';

export interface AddressState {
  error?: string;
}

export interface ProfileState {
  error?: string;
  message?: string;
  fieldErrors?: {
    fullName?: string;
    phone?: string;
  };
}

export async function updateProfile(
  _prev: ProfileState,
  formData: FormData,
): Promise<ProfileState> {
  const fullName = String(formData.get('fullName') ?? '').trim();
  const phone = String(formData.get('phone') ?? '').trim();
  const fieldErrors: ProfileState['fieldErrors'] = {};

  if (fullName.length < 2) {
    fieldErrors.fullName = 'Enter your full name.';
  }
  if (!isValidPhone(phone)) {
    fieldErrors.phone = 'Enter a valid phone number.';
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  try {
    await apiFetch('/store/auth/me', {
      method: 'PATCH',
      body: JSON.stringify({
        fullName,
        ...(phone ? { phone } : { phone: '' }),
      }),
    });
    revalidatePath('/account');
    return { message: 'Your profile has been updated.' };
  } catch (error) {
    return {
      error: error instanceof ApiError ? error.message : 'Could not save profile.',
    };
  }
}

export async function createAddress(
  _prev: AddressState,
  formData: FormData,
): Promise<AddressState> {
  try {
    await apiFetch('/store/addresses', {
      method: 'POST',
      body: JSON.stringify({
        fullName: String(formData.get('fullName') ?? '').trim(),
        phone: String(formData.get('phone') ?? '').trim(),
        line1: String(formData.get('line1') ?? '').trim(),
        line2: String(formData.get('line2') ?? '').trim(),
        city: String(formData.get('city') ?? '').trim(),
        state: String(formData.get('state') ?? '').trim(),
        pincode: String(formData.get('pincode') ?? '').trim(),
        country: 'India',
        isDefault: formData.get('isDefault') === 'on',
      }),
    });
    revalidatePath('/account/addresses');
    return {};
  } catch (error) {
    return {
      error: error instanceof ApiError ? error.message : 'Could not save address.',
    };
  }
}

export async function addWishlistItem(productId: string) {
  await apiFetch('/store/wishlist', {
    method: 'POST',
    body: JSON.stringify({ productId }),
  });
  revalidatePath('/account/wishlist');
}

export async function removeWishlistItem(productId: string) {
  await apiFetch(`/store/wishlist/${productId}`, { method: 'DELETE' });
  revalidatePath('/account/wishlist');
}
