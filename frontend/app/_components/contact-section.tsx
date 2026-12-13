import { Mail, MapPin, Phone } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { ContactForm } from './contact-form';

const CONTACT_INFO = [
  {
    icon: Phone,
    title: 'Téléphone',
    subtitle: 'Disponible 24h/24, 7j/7',
    value: '+237 6XX XXX XXX',
    href: 'tel:+2376XXXXXXXX',
  },
  {
    icon: Mail,
    title: 'Email',
    subtitle: 'Réponse sous 24h',
    value: 'contact@skyairlines.com',
    href: 'mailto:contact@skyairlines.com',
  },
] as const;

export function ContactSection() {
  return (
    <section id="contact" className="py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
              <Mail className="h-4 w-4" />
              <span>Nous sommes là pour vous</span>
            </div>
            <h2 className="font-heading mb-4 text-4xl font-bold text-foreground">Contactez-nous</h2>
            <p className="mb-8 text-lg text-muted-foreground">
              Notre équipe est disponible 24/7 pour répondre à toutes vos questions et vous
              accompagner dans vos réservations.
            </p>

            <div className="space-y-6">
              {CONTACT_INFO.map(({ icon: Icon, title, subtitle, value, href }) => (
                <Card key={title} className="p-6 transition-shadow hover:shadow-lg">
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                      <Icon className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="mb-1 font-semibold text-card-foreground">{title}</h3>
                      <p className="mb-2 text-sm text-muted-foreground">{subtitle}</p>
                      <a href={href} className="font-semibold text-primary hover:underline">
                        {value}
                      </a>
                    </div>
                  </div>
                </Card>
              ))}

              <Card className="p-6 transition-shadow hover:shadow-lg">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                    <MapPin className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="mb-1 font-semibold text-card-foreground">Adresse</h3>
                    <p className="mb-2 text-sm text-muted-foreground">Nos bureaux</p>
                    <p className="text-foreground">
                      Douala, Cameroun
                      <br />
                      Bonanjo, Rue de la Liberté
                    </p>
                  </div>
                </div>
              </Card>
            </div>
          </div>

          <ContactForm />
        </div>
      </div>
    </section>
  );
}
