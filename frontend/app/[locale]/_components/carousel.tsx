'use client';

import { useTranslations } from 'next-intl';
import { useRef, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useDragScroll } from './use-drag-scroll';

export function Carousel({ children }: Readonly<{ children: ReactNode }>) {
  const track = useRef<HTMLUListElement>(null);
  const dragHandlers = useDragScroll();
  const t = useTranslations('home.carousel');
  // The scroll-smooth class gives the animation, which reduced motion switches off.
  const move = (direction: number) =>
    track.current?.scrollBy({ left: direction * track.current.clientWidth * 0.8 });

  return (
    <div className="mt-6">
      <div className="hidden justify-end gap-2 sm:flex">
        <Button
          variant="outline"
          size="icon"
          className="size-11 rounded-full"
          onClick={() => move(-1)}
        >
          <ChevronLeft />
          <span className="sr-only">{t('previous')}</span>
        </Button>
        <Button size="icon" className="size-11 rounded-full" onClick={() => move(1)}>
          <ChevronRight />
          <span className="sr-only">{t('next')}</span>
        </Button>
      </div>
      <ul
        ref={track}
        {...dragHandlers}
        className="flex cursor-grab snap-x snap-mandatory gap-5 overflow-x-auto overflow-y-hidden scroll-smooth py-4 select-none [scrollbar-width:none] active:cursor-grabbing [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </ul>
    </div>
  );
}
