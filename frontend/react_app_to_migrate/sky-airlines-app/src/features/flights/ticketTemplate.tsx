import { Plane, User, Shield } from "lucide-react";

// Ce composant peut être utilisé avec react-pdf ou html2canvas + jsPDF
// Pour la génération PDF, utilisez @react-pdf/renderer ou html2pdf.js

interface TicketData {
  bookingReference: string;
  passengerName: string;
  passengerId: string;
  flight: {
    number: string;
    airline: string;
    departure: {
      airport: string;
      code: string;
      city: string;
      date: string;
      time: string;
      terminal?: string;
      gate?: string;
    };
    arrival: {
      airport: string;
      code: string;
      city: string;
      date: string;
      time: string;
      terminal?: string;
    };
  };
  seat?: string;
  class: string;
  baggage: {
    cabin: string;
    checked: string;
  };
  bookingDate: string;
  pnr: string;
}

const FlightTicketTemplate = ({ data }: { data: TicketData }) => {
  return (
    <div className="w-full max-w-4xl mx-auto bg-white p-8" id="ticket-to-print">
      {/* En-tête avec logo */}
      <div className="border-b-2 border-primary pb-6 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-16 h-16 bg-linear-to-br from-primary to-primary/80 rounded-xl flex items-center justify-center shadow-lg">
              <Plane className="w-8 h-8 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">
                Sky Airlines
              </h1>
              <p className="text-sm text-muted-foreground">
                Billet électronique
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm text-muted-foreground mb-1">
              Référence de réservation
            </p>
            <p className="text-2xl font-bold text-primary tracking-wider">
              {data.bookingReference}
            </p>
          </div>
        </div>
      </div>

      {/* Informations passager */}
      <div className="bg-muted/30 rounded-xl p-6 mb-6">
        <div className="flex items-center gap-2 mb-4">
          <User className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-bold text-foreground">
            Informations passager
          </h2>
        </div>
        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <p className="text-xs text-muted-foreground mb-1">
              Nom du passager
            </p>
            <p className="font-semibold text-foreground">
              {data.passengerName}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground mb-1">
              Numéro de billet
            </p>
            <p className="font-mono text-sm text-foreground">
              {data.passengerId}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground mb-1">PNR</p>
            <p className="font-mono text-sm text-foreground">{data.pnr}</p>
          </div>
        </div>
      </div>

      {/* Détails du vol - Design moderne */}
      <div className="relative mb-6">
        {/* Card principale avec effet de découpe */}
        <div className="border-2 border-primary/20 rounded-2xl overflow-hidden">
          {/* Partie supérieure - Infos de vol */}
          <div className="bg-linear-to-br from-primary/5 to-primary/10 p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                  <Plane className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Vol</p>
                  <p className="text-xl font-bold text-foreground">
                    {data.flight.number}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Compagnie</p>
                <p className="font-semibold text-foreground">
                  {data.flight.airline}
                </p>
              </div>
            </div>

            {/* Timeline du vol */}
            <div className="flex items-center justify-between gap-6">
              {/* Départ */}
              <div className="flex-1">
                <div className="text-center md:text-left">
                  <p className="text-4xl font-bold text-primary mb-2">
                    {data.flight.departure.time}
                  </p>
                  <p className="text-lg font-bold text-foreground mb-1">
                    {data.flight.departure.code}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {data.flight.departure.city}
                  </p>
                  <p className="text-xs text-muted-foreground mt-2">
                    {data.flight.departure.date}
                  </p>
                  {data.flight.departure.terminal && (
                    <p className="text-xs text-muted-foreground mt-1">
                      Terminal {data.flight.departure.terminal}
                    </p>
                  )}
                  {data.flight.departure.gate && (
                    <p className="text-xs font-semibold text-primary mt-1">
                      Porte {data.flight.departure.gate}
                    </p>
                  )}
                </div>
              </div>

              {/* Ligne de vol */}
              <div className="flex-1 flex flex-col items-center">
                <div className="w-full relative py-4">
                  <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-primary/30"></div>
                  <div className="relative flex justify-center">
                    <div className="bg-white px-3 py-1 rounded-full border-2 border-primary">
                      <Plane className="w-5 h-5 text-primary transform rotate-90" />
                    </div>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">Vol direct</p>
              </div>

              {/* Arrivée */}
              <div className="flex-1">
                <div className="text-center md:text-right">
                  <p className="text-4xl font-bold text-primary mb-2">
                    {data.flight.arrival.time}
                  </p>
                  <p className="text-lg font-bold text-foreground mb-1">
                    {data.flight.arrival.code}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {data.flight.arrival.city}
                  </p>
                  <p className="text-xs text-muted-foreground mt-2">
                    {data.flight.arrival.date}
                  </p>
                  {data.flight.arrival.terminal && (
                    <p className="text-xs text-muted-foreground mt-1">
                      Terminal {data.flight.arrival.terminal}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Ligne de séparation avec effet perforé */}
          <div className="relative h-8 bg-white">
            <div className="absolute top-0 left-0 right-0 flex justify-between">
              <div className="w-8 h-8 bg-background rounded-full -translate-x-1/2"></div>
              <div className="flex-1 border-t-2 border-dashed border-primary/20 mt-4"></div>
              <div className="w-8 h-8 bg-background rounded-full translate-x-1/2"></div>
            </div>
          </div>

          {/* Partie inférieure - Détails supplémentaires */}
          <div className="p-6 bg-white">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="text-center p-3 bg-muted/30 rounded-lg">
                <p className="text-xs text-muted-foreground mb-1">Siège</p>
                <p className="text-xl font-bold text-primary">
                  {data.seat || "À attribuer"}
                </p>
              </div>
              <div className="text-center p-3 bg-muted/30 rounded-lg">
                <p className="text-xs text-muted-foreground mb-1">Classe</p>
                <p className="text-sm font-semibold text-foreground">
                  {data.class}
                </p>
              </div>
              <div className="text-center p-3 bg-muted/30 rounded-lg">
                <p className="text-xs text-muted-foreground mb-1">
                  Bagage cabine
                </p>
                <p className="text-sm font-semibold text-foreground">
                  {data.baggage.cabin}
                </p>
              </div>
              <div className="text-center p-3 bg-muted/30 rounded-lg">
                <p className="text-xs text-muted-foreground mb-1">
                  Bagage soute
                </p>
                <p className="text-sm font-semibold text-foreground">
                  {data.baggage.checked}
                </p>
              </div>
            </div>

            {/* QR Code et Code-barres */}
            <div className="border-t-2 border-dashed border-border pt-6">
              <div className="grid md:grid-cols-2 gap-6">
                {/* QR Code */}
                <div className="flex flex-col items-center">
                  <p className="text-xs text-muted-foreground mb-3 uppercase tracking-wide">
                    Code QR d'embarquement
                  </p>
                  <div className="w-40 h-40 bg-white border-2 border-primary/20 rounded-lg p-2 flex items-center justify-center">
                    {/* Placeholder pour QR Code - Utiliser qrcode.react en production */}
                    <div className="w-full h-full bg-linear-to-br from-primary/10 to-primary/5 rounded flex items-center justify-center">
                      <div className="text-center">
                        <div className="w-32 h-32 border-4 border-primary/30 rounded-lg mb-2 grid grid-cols-3 gap-1 p-2">
                          {[...Array(9)].map((_, i) => (
                            <div
                              key={i}
                              className={`rounded ${i % 2 === 0 ? "bg-primary" : "bg-primary/20"
                                }`}
                            ></div>
                          ))}
                        </div>
                        <p className="text-xs text-muted-foreground">QR Code</p>
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2 text-center">
                    Scannez à l'aéroport
                  </p>
                </div>

                {/* Code-barres */}
                <div className="flex flex-col items-center justify-center">
                  <p className="text-xs text-muted-foreground mb-3 uppercase tracking-wide">
                    Code-barres
                  </p>
                  <div className="w-full max-w-sm">
                    {/* Placeholder pour Code-barres - Utiliser react-barcode en production */}
                    <div className="bg-white border-2 border-primary/20 rounded-lg p-4">
                      <div className="flex gap-0.5 h-24 items-end justify-center">
                        {[...Array(30)].map((_, i) => (
                          <div
                            key={i}
                            className="bg-foreground w-1 rounded-t"
                            style={{ height: `${Math.random() * 80 + 20}%` }}
                          ></div>
                        ))}
                      </div>
                      <p className="text-center font-mono text-sm mt-2 tracking-wider text-foreground">
                        {data.bookingReference}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2 text-center">
                    Code de réservation
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Informations importantes */}
      <div className="bg-info/10 border border-info/20 rounded-xl p-5 mb-6">
        <div className="flex items-start gap-3">
          <Shield className="w-5 h-5 text-info shrink-0 mt-0.5" />
          <div className="space-y-2 text-sm">
            <p className="font-semibold text-foreground">
              Informations importantes
            </p>
            <ul className="space-y-1 text-muted-foreground text-xs">
              <li>
                • Présentez-vous à l'enregistrement au moins 2 heures avant le
                départ
              </li>
              <li>
                • Une pièce d'identité valide est obligatoire pour
                l'embarquement
              </li>
              <li>• L'embarquement ferme 30 minutes avant le départ</li>
              <li>
                • Gardez ce billet électronique sur vous durant tout le voyage
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-border pt-4">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="text-xs text-muted-foreground">
            <p>Réservé le {data.bookingDate}</p>
            <p className="mt-1">Billet électronique valide • Ne pas jeter</p>
          </div>
          <div className="text-xs text-muted-foreground text-right">
            <p className="font-semibold text-foreground">Sky Airlines</p>
            <p>Support 24/7 : +237 6XX XXX XXX</p>
            <p>www.skyairlines.com</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// Exemple de données
const sampleTicketData: TicketData = {
  bookingReference: "SKY2K5A8",
  passengerName: "DUPONT Jean",
  passengerId: "1234567890123",
  pnr: "ABC123",
  flight: {
    number: "SA 245",
    airline: "Sky Airlines",
    departure: {
      airport: "Aéroport International de Douala",
      code: "DLA",
      city: "Douala",
      date: "Jeudi 4 décembre 2025",
      time: "06:30",
      terminal: "2",
      gate: "A12",
    },
    arrival: {
      airport: "John F. Kennedy International",
      code: "JFK",
      city: "New York",
      date: "Jeudi 4 décembre 2025",
      time: "17:55",
      terminal: "4",
    },
  },
  seat: "12A",
  class: "Économique",
  baggage: {
    cabin: "10 kg",
    checked: "23 kg",
  },
  bookingDate: "28 novembre 2025",
};

export default function TicketPreview() {
  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">
              Aperçu du billet
            </h1>
            <p className="text-muted-foreground">
              Template pour génération PDF
            </p>
          </div>
          <button
            onClick={() => window.print()}
            className="px-6 py-3 bg-primary text-primary-foreground rounded-lg font-semibold hover:bg-primary/90 transition-colors"
          >
            Télécharger PDF
          </button>
        </div>

        <FlightTicketTemplate data={sampleTicketData} />

        {/* Instructions d'intégration */}
        <div className="bg-muted/30 rounded-xl p-6 border border-border">
          <h3 className="font-bold text-foreground mb-3">
            📦 Intégration pour génération PDF
          </h3>
          <div className="space-y-2 text-sm text-muted-foreground">
            <p>
              <strong>Option 1 - html2pdf.js:</strong>
            </p>
            <code className="block bg-background p-3 rounded text-xs">
              npm install html2pdf.js
              <br />
              html2pdf().from(document.getElementById('ticket-to-print')).save('billet.pdf');
            </code>

            <p className="mt-4">
              <strong>Option 2 - @react-pdf/renderer:</strong>
            </p>
            <code className="block bg-background p-3 rounded text-xs">
              npm install @react-pdf/renderer
              <br />
              // Convertir le composant en format @react-pdf/renderer
            </code>

            <p className="mt-4">
              <strong>Pour les codes:</strong>
            </p>
            <code className="block bg-background p-3 rounded text-xs">
              npm install qrcode.react react-barcode
              <br />
              // Remplacer les placeholders par les vrais composants
            </code>
          </div>
        </div>
      </div>
    </div>
  );
}
