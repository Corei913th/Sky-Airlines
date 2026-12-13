'use client';

import { useRef, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function Carousel({ children }: Readonly<{ children: ReactNode }>) {
  const track = useRef<HTMLUListElement>(null);
  // The scroll-smooth class gives the animation, which reduced motion switches off.
  const move = (direction: number) =>
    track.current?.scrollBy({ left: direction * track.current.clientWidth * 0.8 });

  return (
    <div className="mt-6">
      <div className="flex justify-end gap-2">
        <Button variant="outline" size="icon" className="rounded-full" onClick={() => move(-1)}>
          <ChevronLeft />
          <span className="sr-only">Destinations précédentes</span>
        </Button>
        <Button size="icon" className="rounded-full" onClick={() => move(1)}>
          <ChevronRight />
          <span className="sr-only">Destinations suivantes</span>
        </Button>
      </div>
      <ul
        ref={track}
        className="flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth py-4"
      >
        {children}
      </ul>
    </div>
  );
}
