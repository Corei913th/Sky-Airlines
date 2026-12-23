import { ChevronDown } from 'lucide-react';
import { PaperPlane } from './paper-plane';
import { Reveal } from './reveal';
import { SectionHeading } from './section-heading';

const QUESTIONS = [
  {
    question: 'Les prix affichés comprennent-ils les frais ?',
    answer:
      'Oui. Ils sont affichés en FCFA ou en euros, frais de service inclus. Le paiement se fait en FCFA.',
  },
  {
    question: 'Le prix peut-il changer ?',
    answer:
      'Les tarifs des compagnies évoluent : le prix est vérifié à nouveau avant la réservation.',
  },
  {
    question: 'Faut-il un compte pour chercher un vol ?',
    answer: 'Non, la recherche est ouverte à tous.',
  },
  {
    question: 'Comment payer ?',
    answer: 'Par Mobile Money ou par carte bancaire.',
  },
  {
    question: 'Quand vais-je recevoir mon billet ?',
    answer: 'Par e-mail, une fois le vol payé et confirmé.',
  },
  {
    question: 'Serai-je prévenu avant le départ ?',
    answer: 'Oui, par e-mail 48 h puis 3 h avant chaque départ.',
  },
] as const;

export function FaqSection() {
  return (
    <section
      id="faq"
      className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_2fr] lg:px-8"
    >
      <div>
        <SectionHeading title="Questions fréquentes" text="Ce qu’il faut savoir avant de partir." />
        <PaperPlane className="mt-8 w-32" />
      </div>
      <Reveal className="space-y-3">
        {QUESTIONS.map(({ question, answer }) => (
          <details
            key={question}
            name="faq"
            className="group rounded-2xl border bg-card px-5 shadow-sm transition-shadow hover:shadow-md"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-medium text-card-foreground">
              {question}
              <ChevronDown className="h-5 w-5 shrink-0 text-primary transition-transform group-open:rotate-180" />
            </summary>
            <p className="motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-top-2 pb-4 text-muted-foreground">
              {answer}
            </p>
          </details>
        ))}
      </Reveal>
    </section>
  );
}
