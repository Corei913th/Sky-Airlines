import { useState } from "react";
import { Button } from "@/components/ui/button";
import FlightCard from "@/features/flights/components/FlightCard";
import ResultsHeader from "@/features/flights/components/ResultsHeader";
import SortBar, { SortValue } from "@/features/flights/components/SortBar";
import FiltersSidebar from "@/features/flights/components/FiltersSidebar";
import QuickBadges from "@/features/flights/components/QuickBadges";
import Co2Info from "@/features/flights/components/Co2Info";
import { useNavigate, useLocation } from "react-router-dom";
import { useFlightSearch } from "../hooks/queries/useFlightSearch";
import { parseSearchQueryString } from "../utils/searchParams.utils";
import { ErrorScreen, LoadingScreen } from "../components";
import { usePagination } from "@/hooks/usePagination";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useBooking } from "../../bookings/hooks/useBooking";
import { FlightOfferSnapshot } from "../types/flight.type";

export default function FlightsResultsPage() {
  const [sortBy, setSortBy] = useState<SortValue>("best");
  const [showFilters, setShowFilters] = useState(true);
  const [favorites, setFavorites] = useState<string[]>([]);
  const navigate = useNavigate();
  const location = useLocation();
  const { setSearch, setSelectedFlight } = useBooking();

  const searchParams = parseSearchQueryString(location.search);

  const { data: offers = [], isLoading, error } = useFlightSearch(searchParams);

  const {
    currentPage,
    totalPages,
    currentItems: currentOffers,
    goToPage,
    next,
    prev,
    pageInfo,
  } = usePagination(offers, 5);

  const toggleFavorite = (flightId: string) => {
    setFavorites((prev) =>
      prev.includes(flightId)
        ? prev.filter((id) => id !== flightId)
        : [...prev, flightId]
    );
  };

  const handleGoToLastPage = () => {
    navigate(-1);
  };

  const handleSelectFlight = (id: string) => {
    const selectedOffer = offers.find((offer) => offer.id === id);
    if (selectedOffer && searchParams) {
      // Mettre à jour le contexte de réservation
      setSearch(searchParams);
      setSelectedFlight({
        data: selectedOffer,
      } as FlightOfferSnapshot);

      // Debug logging
      console.log("FlightResultsPage - Selected flight:", {
        data: selectedOffer,
      });

      // Naviguer vers la page de réservation avec les données dans le state
      navigate("/booking/passengers", {
        state: {
          selectedFlight: { data: selectedOffer },
          searchParams
        }
      });
    }
  };


  if (isLoading) {
    return <LoadingScreen />;
  }


  if (error) {
    return (
      <ErrorScreen
        title="Erreur de recherche"
        message=" Une erreur s'est produite lors de la recherche de vols."
        onBack={handleGoToLastPage}
      />
    );
  }


  if (!offers || offers.length === 0) {
    return <ErrorScreen onBack={handleGoToLastPage} />;
  }

  // Derived header info from first offer
  const first = offers[0];
  const firstItin = first?.itineraries[0];
  const firstDep = firstItin?.segments[0]?.departure.iataCode ?? "";
  const firstArr =
    firstItin?.segments[firstItin.segments.length - 1]?.arrival.iataCode ?? "";
  const depDate = firstItin?.segments[0]?.departure.at
    ? new Date(firstItin.segments[0].departure.at).toLocaleDateString("fr-FR", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    })
    : "";
  const paxLabel = `${first.travelerPricings.length} voyageur${first.travelerPricings.length > 1 ? "s" : ""
    }`;

  // Airlines list
  const airlines = Array.from(
    new Set(
      offers.flatMap((o) =>
        o.validatingAirlineCodes?.length
          ? o.validatingAirlineCodes
          : [o.itineraries[0].segments[0].carrierCode]
      )
    )
  );

  // Min price by number of stops (1 and 2+)
  const minPriceByStops: Record<string, number> = {};
  const byStops = new Map<string, number>();
  offers.forEach((o) => {
    const stops = Math.max(0, o.itineraries[0].segments.length - 1);
    const key = stops >= 2 ? "2+" : String(stops);
    const price = Number(o.price.total);
    const current = byStops.get(key);
    if (current === undefined || price < current) byStops.set(key, price);
  });
  byStops.forEach((v, k) => {
    minPriceByStops[k] = v;
  });

  return (
    <div className="min-h-screen bg-gray-50 relative">
      <ResultsHeader
        origin={firstDep}
        destination={firstArr}
        dateLabel={depDate}
        paxLabel={paxLabel}
        onEdit={() => { }}
      />

      <SortBar
        sortBy={sortBy}
        onSortChange={setSortBy}
        showFilters={showFilters}
        onToggleFilters={() => setShowFilters(!showFilters)}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-4 gap-6">
          {showFilters && (
            <FiltersSidebar
              airlines={airlines}
              minPriceByStops={minPriceByStops}
            />
          )}

          <div
            className={`${showFilters ? "lg:col-span-3" : "lg:col-span-4"
              } space-y-4`}
          >
            <QuickBadges offers={offers} />

            <Co2Info
              text={`Ce vol émet 10 % d'équivalent CO₂ en moins qu'un vol classique sur cet itinéraire.`}
            />

            {currentOffers.map((offer) => (
              <FlightCard
                key={offer.id}
                offer={offer}
                favorite={favorites.includes(offer.id)}
                onToggleFavorite={toggleFavorite}
                onSelect={(id) => handleSelectFlight(id)}
              />
            ))}

            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-6">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={prev}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft />
                </Button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (page) => (
                    <Button
                      key={page}
                      variant={currentPage === page ? "default" : "outline"}
                      size="sm"
                      onClick={() => goToPage(page)}
                    >
                      {page}
                    </Button>
                  )
                )}

                <Button
                  variant="outline"
                  size="sm"
                  onClick={next}
                  disabled={currentPage === totalPages}
                >
                  <ChevronRight />
                </Button>
              </div>
            )}

            <div className="text-center text-sm text-gray-600 pt-4">
              Affichage de {pageInfo.startIndex + 1}-{pageInfo.endIndex} sur{" "}
              {offers.length} vols
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
