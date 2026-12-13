import { useState } from "react";
import {
  Plane,
  Calendar,
  Users,
  CheckCircle2,
  Clock,
  XCircle,
  ChevronRight,
  Download,
  Mail,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useUserBookings } from "../hooks/queries/useBooking";
import { useNavigate } from "react-router-dom";



interface BookingDisplay {
  id: string;
  status: string;
  route: { from: string; to: string; fromCode: string; toCode: string };
  departure: { date: string; time: string };
  arrival: { date: string; time: string };
  passengers: number;
  price: number;
  bookingDate: string;
}

const getStatusConfig = (status: string) => {
  const configs = {
    confirmed: {
      label: "Confirmé",
      icon: CheckCircle2,
      variant: "success",
      bgClass: "bg-success/10 text-success border-success/20",
    },
    pending: {
      label: "En attente",
      icon: Clock,
      variant: "warning",
      bgClass: "bg-warning/10 text-warning border-warning/20",
    },
    cancelled: {
      label: "Annulé",
      icon: XCircle,
      variant: "destructive",
      bgClass: "bg-destructive/10 text-destructive border-destructive/20",
    },
  };
  return configs[status as keyof typeof configs] || configs.confirmed;
};

export default function UserBookingsPage() {
  const [filterStatus, setFilterStatus] = useState("all");
  const [sortBy, setSortBy] = useState("date-desc");

  const navigate = useNavigate();

  const { data: bookings = [], isLoading, error } = useUserBookings();

  // console.log('Bookings received:', bookings);

  const displayBookings: BookingDisplay[] = bookings.map(booking => {

    const offerData = booking.offerSnapshot;
    console.log('offerData:', offerData);

    // Pour un aller-retour, itineraries[0] = aller, itineraries[1] = retour
    const outboundItinerary = offerData?.itineraries?.[0];
    //const returnItinerary = offerData?.itineraries?.[1];

    // Premier segment de l'aller
    const outboundDeparture = outboundItinerary?.segments?.[0]?.departure;
    const outboundArrival = outboundItinerary?.segments?.[outboundItinerary.segments.length - 1]?.arrival;

    // Premier segment du retour (si existe)
    /*const returnDeparture = returnItinerary?.segments?.[0]?.departure;
    const returnArrival = returnItinerary?.segments?.[returnItinerary.segments.length - 1]?.arrival;*/

    // Debug logs removed

    // Fonction helper pour parser les dates de manière sécurisée
    const parseDate = (dateString: string | undefined) => {
      if (!dateString) return null;
      try {
        const date = new Date(dateString);
        return isNaN(date.getTime()) ? null : date;
      } catch (error) {
        console.error('Error parsing date:', dateString, error);
        return null;
      }
    };

    const departureDate = parseDate(outboundDeparture?.at);
    const arrivalDate = parseDate(outboundArrival?.at);


    let bookingDate: Date;
    try {
      bookingDate = new Date(booking.created_at);
      if (isNaN(bookingDate.getTime())) {
        bookingDate = new Date();
      }
    } catch (_) {
      bookingDate = new Date();
    }


    // Fallback pour les réservations sans données de vol complètes
    const hasFlightData = !!(outboundDeparture?.at && outboundArrival?.at);

    return {
      id: booking.id,
      status: booking.status.toLowerCase(),
      route: {
        from: outboundDeparture?.iataCode || "À définir",
        to: outboundArrival?.iataCode || "À définir",
        fromCode: outboundDeparture?.iataCode || "--",
        toCode: outboundArrival?.iataCode || "--"
      },
      departure: {
        date: (departureDate && !isNaN(departureDate.getTime())) ? departureDate.toLocaleDateString('fr-FR') : (hasFlightData ? "Date à confirmer" : "Réservation du " + bookingDate.toLocaleDateString('fr-FR')),
        time: (departureDate && !isNaN(departureDate.getTime())) ? departureDate.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : (hasFlightData ? "Heure à confirmer" : "--:--")
      },
      arrival: {
        date: (arrivalDate && !isNaN(arrivalDate.getTime())) ? arrivalDate.toLocaleDateString('fr-FR') : (hasFlightData ? "Date à confirmer" : "Réservation du " + bookingDate.toLocaleDateString('fr-FR')),
        time: (arrivalDate && !isNaN(arrivalDate.getTime())) ? arrivalDate.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : (hasFlightData ? "Heure à confirmer" : "--:--")
      },
      passengers: booking.passengers?.length ?? 1,
      price: booking.totalAmount,
      bookingDate: bookingDate.toLocaleDateString('fr-FR'),
    };
  });

  const filteredBookings = displayBookings.filter(
    (booking) => filterStatus === "all" || booking.status === filterStatus
  );

  const handleGotoFlightSearch = () => {
    navigate('/flights-offers-search',
      {
        replace: true
      }
    )
  }

  /*const handleDownloadTicket = async (bookingId: string) => {

  }*/

  return (
    <div className="min-h-screen bg-background">

      <div className="bg-linear-to-r from-primary to-primary/80 text-primary-foreground py-12 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold mb-2">Mes réservations</h1>
          <p className="text-primary-foreground/80">
            Gérez et consultez toutes vos réservations de vols
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {isLoading && (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-2 text-muted-foreground">Chargement de vos réservations...</span>
          </div>
        )}


        {error && (
          <Card className="p-6 mb-6 border-destructive/20 bg-destructive/5">
            <div className="text-center">
              <XCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-destructive mb-2">
                Erreur de chargement
              </h3>
              <p className="text-muted-foreground">
                Impossible de charger vos réservations. Veuillez réessayer.
              </p>
            </div>
          </Card>
        )}


        {!isLoading && !error && (
          <Card className="p-5 mb-6 ">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex-1 min-w-64 justify-end">
                <Label className="text-sm font-semibold mb-2 block">
                  Filtrer par statut
                </Label>
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="h-10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Toutes les réservations</SelectItem>
                    <SelectItem value="confirmed">Confirmées</SelectItem>
                    <SelectItem value="pending">En attente</SelectItem>
                    <SelectItem value="cancelled">Annulées</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex-1 flex items-center min-w-64 justify-end">
                <div className="flex flex-col gap-0">
                  <Label className="text-sm font-semibold mb-2 block">
                    Trier par
                  </Label>
                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger className="h-10">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="date-desc">
                        Date (Plus récent)
                      </SelectItem>
                      <SelectItem value="date-asc">Date (Plus ancien)</SelectItem>
                      <SelectItem value="price-desc">
                        Prix (Décroissant)
                      </SelectItem>
                      <SelectItem value="price-asc">Prix (Croissant)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </Card>

        )}
        <div className="space-y-4">
          {filteredBookings.length === 0 ? (
            <Card className="p-12 text-center">
              <Plane className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Aucune réservation trouvée
              </h3>
              <p className="text-muted-foreground mb-6">
                Vous n'avez pas encore de réservation correspondant à ces
                critères.
              </p>
              <Button onClick={handleGotoFlightSearch}>
                Rechercher un vol
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Card>
          ) : (
            filteredBookings.map((booking) => {
              const statusConfig = getStatusConfig(booking?.status || "pending");
              const StatusIcon = statusConfig.icon;

              return (
                <Card
                  key={booking?.id}
                  className="hover:shadow-lg transition-shadow"
                >
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-bold text-foreground">
                            {booking?.route?.from || "Départ"} → {booking?.route?.to || "Arrivée"}
                          </h3>
                          <Badge className={statusConfig.bgClass}>
                            <StatusIcon className="w-3 h-3 mr-1" />
                            {statusConfig.label}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Réservation N° {booking.id}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-foreground">
                          {booking.price} XAF
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {booking.passengers} passager
                          {booking.passengers > 1 ? "s" : ""}
                        </p>
                      </div>
                    </div>

                    <div className="grid md:grid-cols-3 gap-6 mb-6">
                      <div className="flex items-start gap-3">
                        <Calendar className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                        <div>
                          <p className="text-sm font-semibold text-foreground mb-1">
                            Date de départ
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {booking.departure.date}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {booking.departure.time}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <Plane className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                        <div>
                          <p className="text-sm font-semibold text-foreground mb-1">
                            Itinéraire
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {booking.route.fromCode} → {booking.route.toCode}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Arrivée: {booking.arrival.time}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <Users className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                        <div>
                          <p className="text-sm font-semibold text-foreground mb-1">
                            Passagers
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {booking.passengers} adulte
                            {booking.passengers > 1 ? "s" : ""}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Économie
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-border">
                      <p className="text-xs text-muted-foreground">
                        Réservé le {booking.bookingDate}
                      </p>
                      <div className="flex items-center gap-2">
                        {booking.status === "confirmed" && (
                          <>
                            <Button variant="outline" size="sm">
                              <Download className="w-4 h-4 mr-2" />
                              E-ticket
                            </Button>
                            <Button variant="outline" size="sm">
                              <Mail className="w-4 h-4 mr-2" />
                              Envoyer
                            </Button>
                          </>
                        )}
                        <Button size="sm">
                          Voir le détail
                          <ChevronRight className="w-4 h-4 ml-2" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })
          )}

          {/* Empty State CTA */}
          {filteredBookings.length > 0 && (
            <Card className="mt-8 p-8 text-center bg-muted/30">
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Prêt pour votre prochaine aventure ?
              </h3>
              <p className="text-muted-foreground mb-6">
                Découvrez nos destinations et réservez votre prochain vol dès
                maintenant.
              </p>
              <Button onClick={handleGotoFlightSearch}>
                Rechercher un vol
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Card>
          )}
        </div>

      </div>
    </div>
  );
}
