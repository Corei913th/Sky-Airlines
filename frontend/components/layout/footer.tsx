import { MessageCircle, Send, Camera, Briefcase } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/layout/logo';
import { APP_NAME } from '@/constants/app';
import { ROUTES } from '@/constants/routes';

/**
 * Generic stand-ins, not brand logos: lucide-react dropped trademarked
 * social icons (Facebook/Twitter/Instagram/LinkedIn) from its icon set.
 */
const socialIcons = [MessageCircle, Send, Camera, Briefcase];

const quickLinks = [
  { label: 'Rechercher un vol', href: ROUTES.flights },
  { label: 'Mes réservations', href: '#' },
  { label: 'Destinations', href: '#destinations' },
  { label: 'Offres spéciales', href: '#' },
  { label: 'FAQ', href: '#' },
];

const supportLinks = [
  "Centre d'aide",
  'Nous contacter',
  "Politique d'annulation",
  'Conditions générales',
  'Confidentialité',
];

export function Footer() {
  return (
    <footer className="w-full border-t bg-background text-foreground">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-transparent">
                <Logo />
              </div>
              <span className="text-xl font-bold text-primary">{APP_NAME}</span>
            </div>
            <p className="mb-6 text-sm text-muted-foreground">
              Votre partenaire de confiance pour réserver vos vols au meilleur prix. Service
              premium, support 24/7.
            </p>
            <div className="flex gap-3">
              {socialIcons.map((Icon, index) => (
                <a
                  key={index}
                  href="#"
                  className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted transition-colors hover:bg-primary hover:*:text-primary-foreground"
                >
                  <Icon className="h-5 w-5 text-primary" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="mb-6 text-lg font-bold">Liens rapides</h3>
            <ul className="space-y-3">
              {quickLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-primary"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-6 text-lg font-bold">Support</h3>
            <ul className="space-y-3">
              {supportLinks.map((link) => (
                <li key={link}>
                  <a
                    href="#"
                    className="text-sm text-muted-foreground transition-colors hover:text-primary"
                  >
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-6 text-lg font-bold">Newsletter</h3>
            <p className="mb-4 text-sm text-muted-foreground">
              Recevez nos meilleures offres et promotions directement par email.
            </p>
            <div className="space-y-3">
              <Input type="email" placeholder="Votre email" className="h-11" />
              <Button className="h-11 w-full">S&apos;abonner</Button>
            </div>
          </div>
        </div>

        <div className="border-t border-border py-6">
          <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
            <p className="text-sm text-muted-foreground">
              © 2025 {APP_NAME}. Tous droits réservés.
            </p>
            <div className="flex items-center gap-6 text-sm text-muted-foreground">
              <a href="#" className="transition-colors hover:text-primary">
                Mentions légales
              </a>
              <a href="#" className="transition-colors hover:text-primary">
                Cookies
              </a>
              <a href="#" className="transition-colors hover:text-primary">
                Plan du site
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
