import { Plane, Quote, Star } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { LANDING_STATS } from './landing-stats';

const TESTIMONIALS = [
  {
    name: 'Amina K.',
    role: 'Voyageuse fréquente',
    avatar: 'AK',
    rating: 5,
    text: 'Réservation simple et prix imbattable. Le billet est arrivé par email en quelques minutes.',
    destination: 'Douala → Paris',
  },
  {
    name: 'Jean-Paul M.',
    role: 'Entrepreneur',
    avatar: 'JM',
    rating: 5,
    text: 'J’ai comparé plusieurs sites, Sky Airlines avait le meilleur prix et le paiement mobile money a fonctionné du premier coup.',
    destination: 'Yaoundé → Dubaï',
  },
  {
    name: 'Sandrine T.',
    role: 'Consultante',
    avatar: 'ST',
    rating: 5,
    text: 'Support très réactif quand j’ai eu une question sur mes bagages. Je recommande.',
    destination: 'Douala → Istanbul',
  },
] as const;

export function TestimonialsSection() {
  return (
    <section id="testimonials" className="py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-16 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
            <Star className="h-4 w-4 fill-primary" />
            <span>4,9/5 sur Trustpilot</span>
          </div>
          <h2 className="font-heading mb-4 text-4xl font-bold text-foreground">
            Ils nous font confiance
          </h2>
          <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
            Découvrez les avis de nos clients satisfaits à travers le monde.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          {TESTIMONIALS.map((testimonial) => (
            <Card
              key={testimonial.name}
              className="relative p-8 transition-all duration-300 hover:shadow-xl"
            >
              <Quote className="absolute top-6 right-6 h-16 w-16 text-primary opacity-10" />

              <div className="mb-4 flex gap-1">
                {Array.from({ length: testimonial.rating }, (_, i) => (
                  <Star key={i} className="h-5 w-5 fill-amber-500 text-amber-500" />
                ))}
              </div>

              <p className="relative z-10 mb-6 text-foreground">&ldquo;{testimonial.text}&rdquo;</p>

              <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                <Plane className="h-3 w-3" />
                {testimonial.destination}
              </div>

              <div className="flex items-center gap-4 border-t border-border pt-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-linear-to-br from-primary to-primary/80 font-bold text-primary-foreground">
                  {testimonial.avatar}
                </div>
                <div>
                  <p className="font-semibold text-card-foreground">{testimonial.name}</p>
                  <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>

        <div className="mt-16 grid grid-cols-2 gap-6 md:grid-cols-4">
          {LANDING_STATS.map(({ icon: Icon, value, label }) => (
            <div key={label} className="text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                <Icon className="h-6 w-6 text-primary" />
              </div>
              <p className="mb-1 text-3xl font-bold text-foreground">{value}</p>
              <p className="text-sm text-muted-foreground">{label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
