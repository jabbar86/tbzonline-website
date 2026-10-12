import Image, { type ImageProps } from 'next/image';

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
 */
export function Photo({
  src,
  alt,
  unoptimized,
  quality = 85,
  ...props
}: ImageProps & { src: string }) {
  const local = src.startsWith('/') && !src.startsWith('//');
  return (
    <Image
      src={src}
      alt={alt}
      quality={quality}
      unoptimized={unoptimized ?? !(local || OPTIMIZABLE.test(src))}
      {...props}
    />
  );
}
