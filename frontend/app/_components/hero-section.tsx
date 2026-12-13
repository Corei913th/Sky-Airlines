import Link from 'next/link';
import { Award, CheckCircle2, Clock, Shield, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/constants/routes';

const TRUST_ITEMS = [
  {
    icon: Shield,
    iconClass: 'bg-primary/15 text-primary',
    title: 'Paiement sécurisé',
    description: 'Cryptage SSL et conformité PCI-DSS',
  },
  {
    icon: Award,
    iconClass: 'bg-accent text-accent-foreground',
    title: 'Partenaires officiels',
    description: 'Accords directs avec les compagnies',
  },
  {
    icon: Clock,
    iconClass: 'bg-emerald-500/15 text-emerald-500',
    title: 'Support 24/7',
    description: 'Assistance disponible à tout moment',
  },
] as const;

export function HeroSection() {
  return (
    <section className="relative min-h-screen overflow-hidden">
      <div className="absolute top-20 right-0 h-96 w-96 rounded-full bg-primary/10 opacity-20 blur-3xl" />
      <div className="absolute bottom-20 left-0 h-80 w-80 rounded-full bg-amber-500/10 opacity-30 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 pt-12 pb-12 lg:px-8">
        <div className="grid items-center gap-16 lg:grid-cols-2">
          <div className="space-y-8 lg:pr-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-primary shadow-sm">
              <Award className="h-4 w-4" />
              <span>Certifié par +150 compagnies aériennes</span>
            </div>

            <h1 className="font-heading text-5xl leading-tight font-bold text-foreground lg:text-6xl">
              Réservez vos vols en{' '}
              <span className="relative inline-block text-primary">
                toute confiance
                <svg
                  className="absolute -bottom-2 left-0 h-3 w-full"
                  viewBox="0 0 300 12"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M2 8C80 3 160 2 240 6C260 7 280 8 298 7"
                    stroke="currentColor"
                    className="text-amber-500"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>

            <p className="text-xl leading-relaxed text-muted-foreground">
              Prix transparents, sans frais cachés. Support 24/7. Voyagez sereinement avec nos
              partenaires aériens certifiés.
            </p>

            <div className="flex flex-col gap-4 pt-2 sm:flex-row">
              <Button
                size="lg"
                nativeButton={false}
                className="group h-16 rounded-xl px-8 text-base shadow-lg transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl"
                render={<Link href={ROUTES.flights} />}
              >
                Rechercher un vol
                <span className="inline-block transition-transform group-hover:translate-x-1">
                  →
                </span>
              </Button>

              <Button
                size="lg"
                variant="outline"
                nativeButton={false}
                className="h-16 rounded-xl px-8 text-base"
                render={<a href="#how-it-works" />}
              >
                Comment ça marche
              </Button>
            </div>

            <div className="grid gap-6 pt-8 sm:grid-cols-2">
              {TRUST_ITEMS.map(({ icon: Icon, iconClass, title, description }) => (
                <div key={title} className="flex items-start gap-3">
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${iconClass}`}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="mb-1 font-semibold text-foreground">{title}</h3>
                    <p className="text-sm text-muted-foreground">{description}</p>
                  </div>
                </div>
              ))}

              <div className="flex items-start gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-sky-500/15">
                  <div className="flex gap-0.5">
                    {Array.from({ length: 5 }, (_, i) => (
                      <Star key={i} className="h-3 w-3 fill-amber-500 text-transparent" />
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="mb-1 font-semibold text-foreground">4,9/5 sur Trustpilot</h3>
                  <p className="text-sm text-muted-foreground">+12 000 avis clients vérifiés</p>
                </div>
              </div>
            </div>
          </div>

          <div className="relative flex items-center justify-center lg:h-[600px]">
            <div className="relative w-full max-w-lg">
              <div className="relative z-10 overflow-hidden rounded-3xl shadow-2xl transition-transform duration-500 hover:scale-105">
                <svg viewBox="0 0 400 500" className="h-auto w-full" aria-hidden="true">
                  <defs>
                    <linearGradient id="skyGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" style={{ stopColor: 'var(--primary)' }} />
                      <stop offset="100%" stopColor="#1e3a8a" />
                    </linearGradient>
                  </defs>
                  <rect width="400" height="500" fill="url(#skyGradient)" />
                  <ellipse cx="80" cy="100" rx="50" ry="25" fill="white" opacity="0.15" />
                  <ellipse cx="120" cy="90" rx="60" ry="30" fill="white" opacity="0.15" />
                  <ellipse cx="320" cy="150" rx="40" ry="20" fill="white" opacity="0.1" />
                  <g transform="translate(200, 250)">
                    <ellipse cx="0" cy="0" rx="80" ry="25" fill="white" />
                    <rect x="-80" y="-8" width="160" height="16" rx="8" fill="white" />
                    <path d="M -60 0 L -100 -40 L -80 -42 L -50 -5 Z" fill="white" opacity="0.85" />
                    <path d="M 60 0 L 100 -40 L 80 -42 L 50 -5 Z" fill="white" opacity="0.85" />
                    {[-40, -20, 0, 20, 40].map((x) => (
                      <circle key={x} cx={x} cy="0" r="4" className="fill-primary" opacity="0.5" />
                    ))}
                    <path d="M 80 0 L 100 -20 L 95 0 L 100 20 Z" fill="white" opacity="0.85" />
                  </g>
                  <path
                    d="M 50 250 Q 30 255 20 260"
                    stroke="white"
                    strokeWidth="2"
                    opacity="0.3"
                    fill="none"
                  />
                </svg>
              </div>

              <div className="absolute -top-8 -right-8 animate-float rounded-2xl bg-card p-4 shadow-lg ring-1 ring-foreground/10">
                <div className="flex items-center gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/15">
                    <CheckCircle2 className="h-6 w-6 text-emerald-500" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Réservation</p>
                    <p className="text-sm font-bold text-card-foreground">Confirmée</p>
                  </div>
                </div>
              </div>

              <div className="animate-float-delayed absolute -bottom-4 -left-4 rounded-2xl bg-card p-4 shadow-lg ring-1 ring-foreground/10">
                <div className="flex items-center gap-3">
                  <div className="text-3xl">✈️</div>
                  <div>
                    <p className="text-xs text-muted-foreground">Prix moyen économisé</p>
                    <p className="text-lg font-bold text-primary">-18%</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
