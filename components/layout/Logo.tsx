import Link from 'next/link';
import { cn } from '@/lib/utils';

interface LogoProps {
  className?: string;
}

export function Logo({ className }: LogoProps) {
  return (
    <Link
      href="/"
      className={cn(
        'font-sans font-semibold tracking-wider text-[#242321] text-lg sm:text-xl whitespace-nowrap',
        className
      )}
      aria-label="LAYER XYZ Home"
    >
      LAYER XYZ
    </Link>
  );
}
