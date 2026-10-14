'use client';

import Image, { type ImageProps } from 'next/image';
import { useState } from 'react';

/**
 * Hosts next.config.ts lets the image optimizer fetch from. Anything else
 * (an image URL pasted in the admin from another site) is shown as it is:
 * the optimizer refuses unlisted hosts, which would break the page.
 */
const OPTIMIZABLE = /^https:\/\/(?:[a-z0-9-]+\.supabase\.co|images\.unsplash\.com)\//i;

/**
 * next/image with the shop's defaults. Photos are served resized for the
 * screen and as WebP, so a phone downloads a few hundred KB, not the full
 * 2000px upload.
 *
 * If the optimizer fails (e.g. the plan's monthly image quota is used up),
 * the photo falls back to the original file rather than showing broken.
 */
export function Photo({
  src,
  alt,
  unoptimized,
  quality = 85,
  onError,
  ...props
}: ImageProps & { src: string }) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const local = src.startsWith('/') && !src.startsWith('//');
  const optimize = !(unoptimized ?? !(local || OPTIMIZABLE.test(src)));
  const fallback = failedSrc === src;

  return (
    <Image
      src={src}
      alt={alt}
      quality={quality}
      unoptimized={!optimize || fallback}
      onError={(event) => {
        if (optimize && !fallback) setFailedSrc(src);
        onError?.(event);
      }}
      {...props}
    />
  );
}
