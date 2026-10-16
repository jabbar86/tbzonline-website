import Image from 'next/image';

export function BrandLogo({
  size = 40,
  className = '',
  eager = false,
}: {
  size?: number;
  className?: string;
  /** The header logo is on screen at once; the footer one can wait. */
  eager?: boolean;
}) {
  return (
    <span
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-white ${className}`}
      style={{ width: size, height: size }}
    >
      <Image
        src="/logo-mark.png"
        alt="TBZ Online"
        width={size}
        height={size}
        className="size-full object-cover"
        loading={eager ? 'eager' : 'lazy'}
      />
    </span>
  );
}
