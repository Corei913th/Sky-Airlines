import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/constants/routes';
import { Parallax } from './parallax';
import { Photo } from './photo';
import { Reveal } from './reveal';

export function CtaSection() {
  const t = useTranslations('home.cta');
  return (
    <section className="mx-auto max-w-7xl px-4 pt-4 pb-16 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-3xl">
        <Parallax offset={50} className="absolute -inset-y-14 inset-x-0">
          <Photo src="/photos/cta.jpg" alt="" sizes="100vw" className="h-full" />
        </Parallax>
        <div className="absolute inset-0 bg-slate-950/55" />
        <Reveal className="relative px-6 py-20 text-center text-white">
          <h2 className="font-heading text-3xl font-bold text-balance sm:text-4xl">{t('title')}</h2>
          <p className="mt-3 text-white/90">{t('text')}</p>
          <Button
            size="lg"
            className="mt-6 h-12 rounded-lg bg-white px-8 text-base font-bold text-[#0b1b3a] shadow-lg hover:bg-slate-200 active:scale-[0.98] motion-reduce:active:scale-100"
            nativeButton={false}
            render={<Link href={ROUTES.flights} />}
          >
            {t('button')}
            <ArrowRight />
          </Button>
        </Reveal>
      </div>
    </section>
  );
}
