import { Shield, Award, Clock, Star } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "../ui/button";

export default function HeroSection() {
  const navigate = useNavigate();

  return (
    <section className="relative min-h-screen bg-transparent overflow-hidden">

      {/* Décorations */}
      <div className="absolute top-20 right-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl opacity-20" />
      <div className="absolute bottom-20 left-0 w-80 h-80 bg-warning/10 rounded-full blur-3xl opacity-30" />

      <div className="relative max-w-7xl mx-auto px-4 lg:px-8 pt-12 pb-12">
        <div className="grid lg:grid-cols-2 gap-16 items-center">

          {/* Texte */}
          <div className="space-y-8 lg:pr-8">

            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-(--hero-surface) border border-(--hero-border) text-primary px-4 py-2 rounded-full text-sm font-medium shadow-sm">
              <Award className="w-4 h-4" />
              <span>Certifié par +150 compagnies aériennes</span>
            </div>

            {/* Titre */}
            <h1 className="text-5xl lg:text-6xl font-bold leading-tight text-(--hero-text)">
              Réservez vos vols en{" "}
              <span className="text-primary relative inline-block">
                toute confiance
                <svg className="absolute -bottom-2 left-0 w-full h-3" viewBox="0 0 300 12" fill="none">
                  <path
                    d="M2 8C80 3 160 2 240 6C260 7 280 8 298 7"
                    stroke="var(--warning)"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>

            {/* Sous-titre */}
            <p className="text-xl text-(--hero-text-muted) leading-relaxed">
              Prix transparents, sans frais cachés. Support 24/7. Voyagez sereinement avec nos partenaires aériens certifiés.
            </p>

            {/* CTA */}
            <div className="flex flex-col sm:flex-row gap-4 pt-2">
              <Button
                onClick={() => navigate("/flights-offers-search")}
                className="
                h-16
                  cursor-pointer group
                  text-primary-foreground
                  font-semibold px-8 py-4 rounded-xl
                  shadow-lg hover:shadow-xl
                  transition-all duration-300 hover:-translate-y-0.5
                "
              >
                Rechercher un vol
                <span className="inline-block ml-2 group-hover:translate-x-1 transition-transform">→</span>
              </Button>

              <Button
                className="
                h-16
                  bg-(--hero-surface) 
                  text-(--hero-text)
                  border border-(--hero-border)
                  px-8 py-4 rounded-xl
                  hover:bg-(--hero-surface-hover)
                  transition-all duration-300
                "
              >
                Voir nos garanties
              </Button>
            </div>

            {/* Preuves confiance */}
            <div className="grid sm:grid-cols-2 gap-6 pt-8">

              {/* Paiement sécurisé */}
              <div className="flex items-start gap-3">
                <div className="shrink-0 w-12 h-12 bg-primary/15 rounded-xl flex items-center justify-center">
                  <Shield className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Paiement sécurisé</h3>
                  <p className="text-sm text-(--hero-text-muted)">Cryptage SSL et conformité PCI-DSS</p>
                </div>
              </div>

              {/* Partenaires officiels */}
              <div className="flex items-start gap-3">
                <div className="shrink-0 w-12 h-12 bg-accent rounded-xl flex items-center justify-center">
                  <Award className="w-6 h-6 text-accent-foreground" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Partenaires officiels</h3>
                  <p className="text-sm text-(--hero-text-muted)">Accords directs avec les compagnies</p>
                </div>
              </div>

              {/* Support 24/7 */}
              <div className="flex items-start gap-3">
                <div className="shrink-0 w-12 h-12 bg-success/15 rounded-xl flex items-center justify-center">
                  <Clock className="w-6 h-6 text-success" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Support 24/7</h3>
                  <p className="text-sm text-(--hero-text-muted)">Assistance disponible à tout moment</p>
                </div>
              </div>

              {/* Trustpilot */}
              <div className="flex items-start gap-3">
                <div className="shrink-0 w-12 h-12 bg-info/15 rounded-xl flex items-center justify-center">
                  <div className="flex gap-0.5">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-3 h-3  fill-warning text-transparent " />
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold mb-1">4,9/5 sur Trustpilot</h3>
                  <p className="text-sm text-(--hero-text-muted)">+12 000 avis clients vérifiés</p>
                </div>
              </div>
            </div>
          </div>

          {/* Illustration visuelle */}
          <div className="relative lg:h-[600px] flex items-center justify-center">

            {/* Image principale avec effet 3D */}
            <div className="relative w-full max-w-lg">
              <div className="relative z-10 rounded-3xl overflow-hidden shadow-2xl transform hover:scale-105 transition-transform duration-500">
                <svg viewBox="0 0 400 500" className="w-full h-auto">

                  {/* Dégradé ciel */}
                  <defs>
                    <linearGradient id="skyGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="var(--hero-sky-start)" />
                      <stop offset="100%" stopColor="var(--hero-sky-end)" />
                    </linearGradient>
                  </defs>

                  <rect width="400" height="500" fill="url(#skyGradient)" />

                  {/* Nuages */}
                  <ellipse cx="80" cy="100" rx="50" ry="25" fill="var(--hero-cloud)" opacity="0.3" />
                  <ellipse cx="120" cy="90" rx="60" ry="30" fill="var(--hero-cloud)" opacity="0.3" />
                  <ellipse cx="320" cy="150" rx="40" ry="20" fill="var(--hero-cloud)" opacity="0.2" />

                  {/* Avion */}
                  <g transform="translate(200, 250)">
                    <ellipse cx="0" cy="0" rx="80" ry="25" fill="var(--hero-plane-body)" />
                    <rect x="-80" y="-8" width="160" height="16" rx="8" fill="var(--hero-plane-body)" />

                    {/* Ailes */}
                    <path d="M -60 0 L -100 -40 L -80 -42 L -50 -5 Z" fill="var(--hero-plane-wing)" />
                    <path d="M 60 0 L 100 -40 L 80 -42 L 50 -5 Z" fill="var(--hero-plane-wing)" />

                    {/* Fenêtres */}
                    {[-40, -20, 0, 20, 40].map((x) => (
                      <circle key={x} cx={x} cy="0" r="4" fill="var(--hero-plane-window)" opacity="0.5" />
                    ))}

                    {/* Queue */}
                    <path d="M 80 0 L 100 -20 L 95 0 L 100 20 Z" fill="var(--hero-plane-wing)" />

                    {/* Ligne dorée */}
                    <rect x="-85" y="-2" width="170" height="4" fill="var(--hero-plane-line)" opacity="0.6" />
                  </g>

                  {/* Traînée */}
                  <path d="M 50 250 Q 30 255 20 260" stroke="var(--hero-cloud)" strokeWidth="2" opacity="0.4" fill="none" />
                  <path d="M 40 240 Q 20 242 10 245" stroke="var(--hero-cloud)" strokeWidth="1.5" opacity="0.3" fill="none" />
                </svg>
              </div>

              {/* Flottant 1 */}
              <div className="absolute -top-8 -right-8 bg-(--hero-floating-bg) rounded-2xl shadow-lg p-4 animate-float">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center bg-(--hero-floating-success-bg)">
                    <svg className="w-6 h-6 text-(--hero-floating-success-icon)" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293..." clipRule="evenodd" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-xs text-(--hero-floating-text-muted)">Réservation</p>
                    <p className="text-sm font-bold text-(--hero-floating-text-strong)">Confirmée</p>
                  </div>
                </div>
              </div>

              {/* Flottant 2 */}
              <div className="absolute -bottom-4 -left-4 bg-var(--hero-floating-bg) rounded-2xl shadow-lg p-4 animate-float-delayed">
                <div className="flex items-center gap-3">
                  <div className="text-3xl">✈️</div>
                  <div>
                    <p className="text-xs text-(--hero-floating-text-muted)">Prix moyen économisé</p>
                    <p className="text-lg font-bold text-(--hero-floating-blue)">-18%</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Cercles décoratifs */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-(--hero-circle-blue) rounded-full blur-2xl opacity-30" />
            <div className="absolute bottom-0 left-0 w-40 h-40 bg-(--hero-circle-amber) rounded-full blur-2xl opacity-20" />
          </div>

        </div>
      </div>
    </section>
  );
}


