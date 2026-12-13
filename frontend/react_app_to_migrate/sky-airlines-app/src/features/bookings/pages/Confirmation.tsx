import { useLocation, useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useBooking } from "../hooks/useBooking";
import { BookingData, TicketDownloadInfo } from "../types/booking.type";

export default function ConfirmationPage() {
  const navigate = useNavigate();
  const location = useLocation() as {
    state?: {
      bookingId?: string;
      booking?: BookingData;
      tickets?: TicketDownloadInfo[];
    }
  };
  const bookingId = location.state?.bookingId;
  const booking = location.state?.booking;
  const tickets = location.state?.tickets;


  const { passengers, totalAmount } = useBooking();


  if (!bookingId && !booking) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-3xl mx-auto px-4 py-12 space-y-6">
          <h1 className="text-3xl font-bold">Réservation introuvable</h1>
          <p className="text-sm text-muted-foreground">
            Les informations de réservation ne sont pas disponibles.
            Veuillez vérifier vos réservations ou contacter le support.
          </p>
          <Button onClick={() => navigate("/user/bookings")}>
            Voir mes réservations
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-3xl mx-auto px-4 py-12 space-y-6">
        <h1 className="text-3xl font-bold">Confirmation de réservation</h1>
        <p className="text-sm text-muted-foreground">
          Merci pour votre réservation. Un e-mail de confirmation vous sera
          envoyé sous peu.
        </p>

        <Card className="p-6 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">
              ID Réservation
            </span>
            <span className="font-semibold">{bookingId ?? booking?.id ?? "Généré"}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">
              Nombre de passagers
            </span>
            <span className="font-semibold">
              {passengers.length}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Total payé</span>
            <span className="font-semibold">
              {booking?.totalAmount || totalAmount} XAF
            </span>
          </div>
          {booking?.status && (
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Statut</span>
              <span className="font-semibold capitalize">{booking.status.toLowerCase()}</span>
            </div>
          )}
          {tickets && tickets.length > 0 && (
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Billets émis</span>
              <span className="font-semibold">{tickets.length}</span>
            </div>
          )}
        </Card>

        <div className="flex gap-3">
          <Button onClick={() => navigate("/user/bookings")} variant="outline">
            Voir mes réservations
          </Button>
          <Button onClick={() => navigate("/")}>Retour à l'accueil</Button>
        </div>
      </div>
    </div>
  );
}
