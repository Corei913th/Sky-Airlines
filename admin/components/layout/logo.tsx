import { cn } from '@/lib/utils';

/** The application's logo, the same drawing as the public site's, in the brand's navy. */
export function Logo({ className }: Readonly<{ className?: string }>) {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={cn('size-full', className)}>
      <rect x="4" y="4" width="56" height="56" rx="16" className="fill-[#0b1b3a] dark:fill-white" />
      <path
        d="M34.5 25.5 41 19c2.8-2.8 5.4-3.6 6.5-2.5 1.1 1.1.3 3.7-2.5 6.5l-6.5 6.5 4.1 13.7c.3.9.1 1.8-.6 2.4l-1.2 1c-.7.6-1.8.4-2.3-.5l-6-10.6-7 7 .9 4.7c.1.7-.1 1.4-.6 1.9l-1.2 1.2c-.6.6-1.6.4-2-.3l-3.4-5.2-5.2-3.4c-.7-.4-.9-1.4-.3-2l1.2-1.2c.5-.5 1.2-.7 1.9-.6l4.7.9 7-7-10.6-6c-.9-.5-1.1-1.6-.5-2.3l1-1.2c.6-.7 1.5-.9 2.4-.6l13.7 4.1Z"
        className="fill-white dark:fill-[#0b1b3a]"
      />
    </svg>
  );
}
