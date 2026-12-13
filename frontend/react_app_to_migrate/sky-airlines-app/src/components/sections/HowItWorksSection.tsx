import { Search, CreditCard, Plane, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";

export const HowItWorksSection = () => {
  const navigate = useNavigate();
  const steps = [
    {
      number: 1,
      icon: Search,
      title: "Recherchez votre vol",
      description:
        "Utilisez notre moteur de recherche intuitif pour trouver le vol parfait selon vos dates et destinations.",
    },
    {
      number: 2,
      icon: CreditCard,
      title: "Réservez en toute sécurité",
      description:
        "Comparez les prix, sélectionnez votre vol et procédez au paiement sécurisé en quelques clics.",
    },
    {
      number: 3,
      icon: Plane,
      title: "Envolez-vous sereinement",
      description:
        "Recevez votre billet électronique instantanément et profitez de notre support 24/7.",
    },
  ];

  return (
    <section id="how-it-works" className="py-20 bg-transparent">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* En-tête de section */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-4">
            <CheckCircle2 className="w-4 h-4" />
            <span>Simple et rapide</span>
          </div>
          <h2 className="text-4xl font-bold text-foreground mb-4">
            Comment ça marche ?
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Réservez votre vol en 3 étapes simples. Un processus transparent et
            sécurisé.
          </p>
        </div>

        {/* Étapes */}
        <div className="grid md:grid-cols-3 gap-8 relative">
          {/* Ligne de connexion (desktop) */}
          <div className="hidden md:block absolute top-20 left-0 right-0 h-0.5 bg-linear-to-r from-primary/20 via-primary to-primary/20 z-0" />

          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <div key={index} className="relative">
                <Card className="p-8 text-center hover:shadow-xl transition-all duration-300 bg-card border-border relative z-10">
                  {/* Numéro de l'étape */}
                  <div className="w-16 h-16 mx-auto mb-6 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-bold text-2xl shadow-lg">
                    {step.number}
                  </div>

                  {/* Icône */}
                  <div className="w-20 h-20 mx-auto mb-6 bg-primary/10 rounded-2xl flex items-center justify-center">
                    <Icon className="w-10 h-10 text-primary" />
                  </div>

                  {/* Contenu */}
                  <h3 className="text-xl font-bold text-foreground mb-3">
                    {step.title}
                  </h3>
                  <p className="text-muted-foreground">{step.description}</p>
                </Card>
              </div>
            );
          })}
        </div>

        {/* CTA */}
        <div className="text-center mt-12">
          <Button
            size="lg"
            className="h-14 px-8 text-base font-semibold"
            onClick={() => navigate("/flights-offers-search")}
          >
            Commencer maintenant
            <Plane className="w-5 h-5 ml-2" />
          </Button>
        </div>
      </div>
    </section>
  );
};
