import { useTranslations } from 'next-intl';
import { Plane, Search, Ticket } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Reveal } from './reveal';

const STEPS = [
  { icon: Search, id: 'search' },
  { icon: Plane, id: 'choose' },
  { icon: Ticket, id: 'receive' },
] as const;

export function HowItWorksSection() {
  const t = useTranslations('home.how');
  return (
    <section
      id="how-it-works"
      className="scroll-mt-20 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
    >
      <Reveal className="mb-8">
        <h2 className="font-heading text-3xl font-bold text-foreground">{t('title')}</h2>
      </Reveal>

      <ol className="grid gap-6 md:grid-cols-3">
        {STEPS.map(({ icon: Icon, id }, index) => (
          <li key={id}>
            <Reveal delay={index * 0.08} className="h-full">
              <Card className="h-full border p-6 shadow-md">
                <div className="flex size-12 items-center justify-center rounded-full bg-primary/10">
                  <Icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-lg font-bold text-card-foreground">
                  {index + 1}. {t(`${id}.title`)}
                </h3>
                <p className="text-muted-foreground">{t(`${id}.text`)}</p>
              </Card>
            </Reveal>
          </li>
        ))}
      </ol>
    </section>
  );
}
