import { useTranslations } from 'next-intl';
import { BellRing, MailCheck, Smartphone, Wallet } from 'lucide-react';
import { Parallax } from './parallax';
import { Photo } from './photo';
import { Reveal } from './reveal';

const POINTS = [
  { icon: Wallet, id: 'prices' },
  { icon: Smartphone, id: 'payment' },
  { icon: MailCheck, id: 'ticket' },
  { icon: BellRing, id: 'reminders' },
] as const;

export function TrustSection() {
  const t = useTranslations('home.trust');
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid overflow-hidden rounded-3xl bg-primary/10 lg:grid-cols-2">
        <ul className="space-y-6 p-6 sm:p-10">
          {POINTS.map(({ icon: Icon, id }, index) => (
            <li key={id}>
              <Reveal delay={index * 0.1} className="flex gap-4">
                <Icon aria-hidden className="h-8 w-8 shrink-0 text-primary" />
                <div>
                  <h3 className="text-lg font-bold text-foreground">{t(`${id}.title`)}</h3>
                  <p className="text-sm text-muted-foreground">{t(`${id}.text`)}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
        <div className="relative min-h-72 overflow-hidden">
          <Parallax className="absolute -inset-y-10 inset-x-0">
            <Photo
              src="/photos/trust.jpg"
              alt={t('photo')}
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="h-full"
            />
          </Parallax>
        </div>
      </div>
    </section>
  );
}
