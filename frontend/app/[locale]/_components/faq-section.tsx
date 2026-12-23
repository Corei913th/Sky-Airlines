import { useTranslations } from 'next-intl';
import { ChevronDown } from 'lucide-react';
import { PaperPlane } from './paper-plane';
import { Reveal } from './reveal';
import { SectionHeading } from './section-heading';

const QUESTIONS = ['fees', 'change', 'account', 'pay', 'ticket', 'reminder'] as const;

export function FaqSection() {
  const t = useTranslations('home.faq');
  return (
    <section
      id="faq"
      className="scroll-mt-20 mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_2fr] lg:px-8"
    >
      <div>
        <SectionHeading title={t('title')} text={t('text')} />
        <PaperPlane className="mt-8 w-32" />
      </div>
      <Reveal className="space-y-3">
        {QUESTIONS.map((id) => (
          <details
            key={id}
            name="faq"
            className="group rounded-2xl border bg-card px-5 shadow-sm transition-shadow hover:shadow-md"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-medium text-card-foreground">
              {t(`${id}.question`)}
              <ChevronDown className="h-5 w-5 shrink-0 text-primary transition-transform group-open:rotate-180" />
            </summary>
            <p className="motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-top-2 pb-4 text-muted-foreground">
              {t(`${id}.answer`)}
            </p>
          </details>
        ))}
      </Reveal>
    </section>
  );
}
