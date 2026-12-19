import { cn } from '../utils/cn';

// The gold coin-stack mark from the Abdul Qadir Investments logo, on a charcoal tile.
export default function BrandMark({ className, imgClassName }) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-lg bg-gray-950 ring-1 ring-primary-400/40',
        className || 'h-9 w-9'
      )}
    >
      <img
        src="/logo-mark.png"
        alt=""
        aria-hidden="true"
        className={cn('h-[80%] w-[80%] object-contain', imgClassName)}
      />
    </span>
  );
}
