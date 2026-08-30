import Image from 'next/image';

export function BrandLogo({
  size = 40,
  className = '',
}: {
  size?: number;
  className?: string;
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
        priority
      />
    </span>
  );
}
