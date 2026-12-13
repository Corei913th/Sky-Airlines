import Link from 'next/link';
import { MoveLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/constants/routes';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-linear-to-b from-background to-muted/30 px-4 text-center">
      <div className="relative mx-auto max-w-md">
        <div className="absolute -top-20 -left-20 h-40 w-40 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute -bottom-20 -right-20 h-40 w-40 rounded-full bg-primary/10 blur-3xl" />

        <div className="relative z-10 space-y-8 rounded-xl border bg-background/50 p-8 shadow-lg backdrop-blur-sm">
          <div className="relative">
            <h1 className="animate-gradient bg-linear-to-r from-primary to-primary/50 bg-clip-text text-[120px] leading-none font-extrabold tracking-tighter text-transparent">
              404
            </h1>
            <div className="absolute top-1/2 left-1/2 h-32 w-32 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-primary/20 opacity-50" />
            <div className="absolute top-1/2 left-1/2 h-48 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-primary/10 opacity-30" />
          </div>

          <div className="space-y-4">
            <h2 className="text-2xl font-bold">Oups ! Page non trouvée</h2>
            <p className="text-muted-foreground">
              La page que vous recherchez a peut-être été supprimée, son nom a changé, ou elle est
              temporairement indisponible.
            </p>
          </div>

          <Button
            size="lg"
            nativeButton={false}
            className="group relative overflow-hidden"
            render={<Link href={ROUTES.home} className="flex items-center gap-2" />}
          >
            <MoveLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
            <span>Retour à l&apos;accueil</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
