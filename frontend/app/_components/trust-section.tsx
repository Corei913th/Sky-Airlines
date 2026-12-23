import { BellRing, MailCheck, Smartphone, Wallet } from 'lucide-react';
import { Parallax } from './parallax';
import { Photo } from './photo';
import { Reveal } from './reveal';

const POINTS = [
  {
    icon: Wallet,
    title: 'Prix en FCFA ou en euros',
    text: 'Les frais de service sont déjà inclus.',
  },
  {
    icon: Smartphone,
    title: 'Mobile Money ou carte',
    text: 'Payez avec le moyen qui vous convient.',
  },
  { icon: MailCheck, title: 'Billet par e-mail', text: 'Envoyé une fois le vol confirmé.' },
  { icon: BellRing, title: 'Rappels de départ', text: 'Un e-mail 48 h puis 3 h avant chaque vol.' },
] as const;

export function TrustSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid overflow-hidden rounded-3xl bg-primary/10 lg:grid-cols-2">
        <ul className="space-y-6 p-6 sm:p-10">
          {POINTS.map(({ icon: Icon, title, text }, index) => (
            <li key={title}>
              <Reveal delay={index * 0.1} className="flex gap-4">
                <Icon aria-hidden className="h-8 w-8 shrink-0 text-primary" />
                <div>
                  <h3 className="text-lg font-bold text-foreground">{title}</h3>
                  <p className="text-sm text-muted-foreground">{text}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
        <div className="relative min-h-72 overflow-hidden">
          <Parallax className="absolute -inset-y-10 inset-x-0">
            <Photo
              src="/photos/trust.jpg"
              alt="Une terrasse au-dessus d’une baie calme"
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="h-full"
            />
          </Parallax>
        </div>
      </div>
    </section>
  );
}
