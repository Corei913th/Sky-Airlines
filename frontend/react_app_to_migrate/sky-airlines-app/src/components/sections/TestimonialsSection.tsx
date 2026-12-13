import { Plane, Star, Quote, Shield, Clock, Users } from "lucide-react";
import { Card } from "@/components/ui/card";

export const TestimonialsSection = () => {
  const testimonials = [
    {
      name: "Marie Dubois",
      role: "Voyageuse fréquente",
      avatar: "MD",
      rating: 5,
      text: "Service exceptionnel ! J'ai réservé mon vol pour New York en quelques minutes. Le prix était imbattable et le support client très réactif.",
      destination: "Paris → New York",
    },
    {
      name: "Jean Kamdem",
      role: "Entrepreneur",
      avatar: "JK",
      rating: 5,
      text: "Interface très intuitive et processus de réservation fluide. J'apprécie particulièrement la transparence des prix et l'absence de frais cachés.",
      destination: "Douala → Londres",
    },
    {
      name: "Sophie Martin",
      role: "Consultante",
      avatar: "SM",
      rating: 5,
      text: "Excellente expérience du début à la fin. Les options de bagages sont claires et le paiement sécurisé. Je recommande vivement !",
      destination: "Lyon → Dubaï",
    },
  ];

  const stats = [
    { icon: Users, value: "50K+", label: "Clients satisfaits" },
    { icon: Plane, value: "150+", label: "Compagnies partenaires" },
    { icon: Shield, value: "100%", label: "Paiements sécurisés" },
    { icon: Clock, value: "24/7", label: "Support client" },
  ];

  return (
    <section id="testimonials" className="py-20 bg-transparent">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* En-tête de section */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-4">
            <Star className="w-4 h-4 fill-primary" />
            <span>4,9/5 sur Trustpilot</span>
          </div>
          <h2 className="text-4xl font-bold text-foreground mb-4">
            Ils nous font confiance
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Découvrez les avis de nos clients satisfaits à travers le monde.
          </p>
        </div>

        {/* Grille de témoignages */}
        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <Card
              key={index}
              className="p-8 hover:shadow-xl transition-all duration-300 bg-card relative"
            >
              {/* Icône quote */}
              <div className="absolute top-6 right-6 opacity-10">
                <Quote className="w-16 h-16 text-primary" />
              </div>

              {/* Étoiles */}
              <div className="flex gap-1 mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star
                    key={i}
                    className="w-5 h-5 fill-warning text-warning"
                  />
                ))}
              </div>

              {/* Texte */}
              <p className="text-foreground mb-6 relative z-10">
                "{testimonial.text}"
              </p>

              {/* Badge destination */}
              <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-medium mb-4">
                <Plane className="w-3 h-3" />
                {testimonial.destination}
              </div>

              {/* Profil */}
              <div className="flex items-center gap-4 pt-4 border-t border-border">
                <div className="w-12 h-12 rounded-full bg-linear-to-br from-primary to-primary/80 flex items-center justify-center text-primary-foreground font-bold">
                  {testimonial.avatar}
                </div>
                <div>
                  <p className="font-semibold text-foreground">
                    {testimonial.name}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {testimonial.role}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-16">
          {stats &&
            stats.length > 0 &&
            stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div key={index} className="text-center">
                  <div className="w-12 h-12 mx-auto mb-3 bg-primary/10 rounded-xl flex items-center justify-center">
                    <Icon className="w-6 h-6 text-primary" />
                  </div>
                  <p className="text-3xl font-bold text-foreground mb-1">
                    {stat.value}
                  </p>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                </div>
              );
            })}
        </div>
      </div>
    </section>
  );
};
