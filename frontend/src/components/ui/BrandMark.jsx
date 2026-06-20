import { ScanFace } from 'lucide-react';
import clsx from 'clsx';

/**
 * The HSM brand mark. Deliberately an icon, not an image logo - per product
 * requirements, no company/department logo ships with this codebase. Drop
 * a real logo file in later and swap this component out if needed.
 */
export default function BrandMark({ size = 'md', className }) {
  const sizes = {
    sm: { box: 'h-8 w-8', icon: 16, radius: 'rounded-lg' },
    md: { box: 'h-10 w-10', icon: 20, radius: 'rounded-xl' },
    lg: { box: 'h-14 w-14', icon: 28, radius: 'rounded-2xl' },
  };
  const s = sizes[size] || sizes.md;

  return (
    <span
      className={clsx(
        s.box,
        s.radius,
        'inline-flex shrink-0 items-center justify-center bg-accent-500 text-accent-50 shadow-sm ring-1 ring-inset ring-accent-600/40',
        className
      )}
    >
      <ScanFace size={s.icon} strokeWidth={2.25} />
    </span>
  );
}
