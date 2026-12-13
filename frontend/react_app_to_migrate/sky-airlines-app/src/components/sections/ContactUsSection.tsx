import { useState } from "react";
import { Mail, Phone, MapPin, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";

export const ContactSection = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const handleSubmit = () => {
    console.log("Form submitted:", formData);
    // Logique d'envoi du formulaire
  };

  return (
    <section id="contact" className="py-20 bg-transparent">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12">
          {/* Informations de contact */}
          <div>
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-4">
              <Mail className="w-4 h-4" />
              <span>Nous sommes là pour vous</span>
            </div>
            <h2 className="text-4xl font-bold text-foreground mb-4">
              Contactez-nous
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              Notre équipe est disponible 24/7 pour répondre à toutes vos
              questions et vous accompagner dans vos réservations.
            </p>

            {/* Moyens de contact */}
            <div className="space-y-6">
              <Card className="p-6 hover:shadow-lg transition-shadow bg-card">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center shrink-0">
                    <Phone className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">
                      Téléphone
                    </h3>
                    <p className="text-muted-foreground text-sm mb-2">
                      Disponible 24h/24, 7j/7
                    </p>
                    <a
                      href="tel:+237600000000"
                      className="text-primary font-semibold hover:underline"
                    >
                      +237 6XX XXX XXX
                    </a>
                  </div>
                </div>
              </Card>

              <Card className="p-6 hover:shadow-lg transition-shadow bg-card">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center shrink-0">
                    <Mail className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">
                      Email
                    </h3>
                    <p className="text-muted-foreground text-sm mb-2">
                      Réponse sous 24h
                    </p>
                    <a
                      href="mailto:contact@skyairlines.com"
                      className="text-primary font-semibold hover:underline"
                    >
                      contact@skyairlines.com
                    </a>
                  </div>
                </div>
              </Card>

              <Card className="p-6 hover:shadow-lg transition-shadow bg-card">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center shrink-0">
                    <MapPin className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">
                      Adresse
                    </h3>
                    <p className="text-muted-foreground text-sm mb-2">
                      Nos bureaux
                    </p>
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

          {/* Formulaire de contact */}
          <Card className="p-8 bg-card">
            <h3 className="text-2xl font-bold text-foreground mb-6">
              Envoyez-nous un message
            </h3>
            <div className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-sm font-semibold">
                  Nom complet <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="name"
                  placeholder="Mbarga Jean"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="h-11"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-semibold">
                  Adresse email <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="mbarga.jean@exemple.com"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  className="h-11"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="subject" className="text-sm font-semibold">
                  Sujet <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="subject"
                  placeholder="Question sur ma réservation"
                  value={formData.subject}
                  onChange={(e) =>
                    setFormData({ ...formData, subject: e.target.value })
                  }
                  className="h-11"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="message" className="text-sm font-semibold">
                  Message <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="message"
                  placeholder="Décrivez votre demande en détail..."
                  value={formData.message}
                  onChange={(e) =>
                    setFormData({ ...formData, message: e.target.value })
                  }
                  className="min-h-32 resize-none"
                />
              </div>

              <Button onClick={handleSubmit} size="lg" className="w-full h-12">
                <Send className="w-4 h-4 mr-2" />
                Envoyer le message
              </Button>

              <p className="text-xs text-muted-foreground text-center">
                En envoyant ce formulaire, vous acceptez notre politique de
                confidentialité.
              </p>
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
};
