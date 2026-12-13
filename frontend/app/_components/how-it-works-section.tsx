import { Plane, Search, Ticket } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Reveal } from './reveal';

const STEPS = [
  {
    icon: Search,
    title: 'Recherchez votre vol',
    description: 'Indiquez votre départ, votre destination et votre date.',
  },
  {
    icon: Plane,
    title: 'Choisissez votre offre',
    description: 'Comparez les horaires, les escales et les prix avant de vous décider.',
  },
  {
    icon: Ticket,
    title: 'Recevez votre billet',
    description: 'Une fois le vol payé et confirmé, le billet électronique arrive par e-mail.',
  },
] as const;

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <Reveal className="mb-8">
        <h2 className="font-heading text-3xl font-bold text-foreground">Comment ça marche ?</h2>
      </Reveal>

      <ol className="grid gap-6 md:grid-cols-3">
        {STEPS.map(({ icon: Icon, title, description }, index) => (
          <li key={title}>
            <Reveal delay={index * 0.08} className="h-full">
              <Card className="h-full border-0 p-6 shadow-md">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                  <Icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-lg font-bold text-card-foreground">
                  {index + 1}. {title}
                </h3>
                <p className="text-muted-foreground">{description}</p>
              </Card>
            </Reveal>
          </li>
        ))}
      </ol>
    </section>
  );
}
