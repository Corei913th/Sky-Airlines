import Link from 'next/link';
import { CheckCircle2, CreditCard, Plane, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ROUTES } from '@/constants/routes';

const STEPS = [
  {
    number: 1,
    icon: Search,
    title: 'Recherchez votre vol',
    description:
      'Utilisez notre moteur de recherche intuitif pour trouver le vol parfait selon vos dates et destinations.',
  },
  {
    number: 2,
    icon: CreditCard,
    title: 'Réservez en toute sécurité',
    description:
      'Comparez les prix, sélectionnez votre vol et procédez au paiement sécurisé en quelques clics.',
  },
  {
    number: 3,
    icon: Plane,
    title: 'Envolez-vous sereinement',
    description:
      'Recevez votre billet électronique instantanément et profitez de notre support 24/7.',
  },
] as const;

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-16 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
            <CheckCircle2 className="h-4 w-4" />
            <span>Simple et rapide</span>
          </div>
          <h2 className="font-heading mb-4 text-4xl font-bold text-foreground">
            Comment ça marche ?
          </h2>
          <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
            Réservez votre vol en 3 étapes simples. Un processus transparent et sécurisé.
          </p>
        </div>

        <div className="relative grid gap-8 md:grid-cols-3">
          <div className="absolute top-20 right-0 left-0 z-0 hidden h-0.5 bg-linear-to-r from-primary/20 via-primary to-primary/20 md:block" />

          {STEPS.map(({ number, icon: Icon, title, description }) => (
            <Card
              key={title}
              className="relative z-10 border-border p-8 text-center transition-all duration-300 hover:shadow-xl"
            >
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-primary text-2xl font-bold text-primary-foreground shadow-lg">
                {number}
              </div>
              <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-primary/10">
                <Icon className="h-10 w-10 text-primary" />
              </div>
              <h3 className="mb-3 text-xl font-bold text-card-foreground">{title}</h3>
              <p className="text-muted-foreground">{description}</p>
            </Card>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Button
            size="lg"
            className="h-14 gap-2 px-8 text-base"
            nativeButton={false}
            render={<Link href={ROUTES.flights} />}
          >
            Commencer maintenant
            <Plane className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </section>
  );
}
