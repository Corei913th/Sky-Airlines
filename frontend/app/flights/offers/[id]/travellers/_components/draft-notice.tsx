import { Button } from '@/components/ui/button';

export function DraftNotice({ onClear }: Readonly<{ onClear: () => void }>) {
  return (
    <div
      role="status"
      className="flex animate-in items-center justify-between gap-3 rounded-xl border border-primary/30 bg-primary/5 px-4 py-2 text-sm duration-200 fade-in motion-reduce:animate-none"
    >
      <p>Nous avons conservé votre saisie.</p>
      <Button type="button" variant="ghost" className="h-11 shrink-0" onClick={onClear}>
        Effacer
      </Button>
    </div>
  );
}
