'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, Quote, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PaperPlane } from './paper-plane';
import { SectionHeading } from './section-heading';

// Made-up samples, labelled as such on screen: replace them with real reviews before going live.
const REVIEWS = [
  {
    name: 'Sophie M.',
    text: 'Recherche claire et prix en FCFA dès le départ. J’ai trouvé mon vol en quelques minutes.',
  },
  {
    name: 'Arnaud T.',
    text: 'Le billet reçu par e-mail et les rappels avant le départ, c’est très pratique.',
  },
  {
    name: 'Mireille K.',
    text: 'Payer par Mobile Money change tout : pas besoin de carte bancaire.',
  },
] as const;

export function ReviewsSection() {
  const [index, setIndex] = useState(0);
  const { name, text } = REVIEWS[index] ?? REVIEWS[0];
  const move = (step: number) => setIndex((index + step + REVIEWS.length) % REVIEWS.length);

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <SectionHeading
        title="Avis de voyageurs"
        text="Ils ont voyagé, ils partagent leur expérience."
      />
      <div className="mt-8 grid items-center gap-8 md:grid-cols-[1fr_2fr]">
        <div className="relative mx-auto">
          <Image
            src="/photos/auth-signup.webp"
            alt=""
            width={192}
            height={192}
            className="size-48 rounded-full object-cover shadow-xl"
          />
          <PaperPlane className="absolute -top-4 -right-16 w-24" />
        </div>
        <figure
          key={name}
          className="rounded-3xl border bg-card p-6 shadow-lg motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-right-4 sm:p-8"
        >
          <div className="flex items-center justify-between">
            <Quote aria-hidden className="size-10 fill-primary text-primary" />
            <span className="rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">
              Exemple d’avis
            </span>
          </div>
          <blockquote className="mt-3 text-lg text-card-foreground">{text}</blockquote>
          <figcaption className="mt-4 flex flex-wrap items-end justify-between gap-4">
            <span>
              <span className="block font-bold text-card-foreground">{name}</span>
              <span className="flex gap-1" aria-label="5 étoiles sur 5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star key={star} aria-hidden className="size-4 fill-amber-500 text-amber-500" />
                ))}
              </span>
            </span>
            <span className="flex gap-2">
              <Button
                size="icon"
                variant="outline"
                className="rounded-full"
                aria-label="Avis précédent"
                onClick={() => move(-1)}
              >
                <ChevronLeft />
              </Button>
              <Button
                size="icon"
                className="rounded-full"
                aria-label="Avis suivant"
                onClick={() => move(1)}
              >
                <ChevronRight />
              </Button>
            </span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
