import { Send } from 'lucide-react';
import { cn } from '@/lib/utils';

export function PaperPlane({ className }: Readonly<{ className?: string }>) {
  return (
    <div className={cn('animate-float pointer-events-none text-primary', className)} aria-hidden>
      <Send className="ml-auto h-8 w-8 fill-current" />
      <svg viewBox="0 0 120 60" className="h-14 w-28" fill="none">
        <path
          d="M116 4C90 50 50 10 4 56"
          stroke="currentColor"
          strokeWidth="2"
          strokeDasharray="4 7"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
