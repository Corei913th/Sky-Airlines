import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { ArrowLeftRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem } from "@/components/ui/form";
import { Checkbox } from "@/components/ui/checkbox";
import { Card } from "@/components/ui/card";
import { searchFlightDTO, searchFlightSchema } from "../schemas/flightSchema";
import { TravelClass, TripType } from "../types/flight.type";
import { tripTypes } from "../constants/flight.constants";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import FlightLoader from "@/features/flights/components/loader/FlightLoader";
import { AirportField } from "./fields/AirportField";
import DateField from "./fields/DateField";
import PassengerClassPopover from "./fields/PassengerClassPopover";
import { buildSearchUrl } from "../utils/searchParams.utils";

export default function FlightSearchForm() {
  const navigate = useNavigate();

  const form = useForm<searchFlightDTO>({
    resolver: zodResolver(searchFlightSchema),
    defaultValues: {
      tripType: TripType.ROUND_TRIP,
      originLocationCode: "",
      destinationLocationCode: "",
      departureDate: undefined,
      returnDate: undefined,
      adults: 1,
      children: 0,
      infants: 0,
      travelClass: TravelClass.ECONOMY,
      nearbyAirportsFrom: false,
      nearbyAirportsTo: false,
      directFlights: false,
    },
  });

  const [isLoading, setIsLoading] = useState(false);

  const onSubmit = async (values: searchFlightDTO) => {
    setIsLoading(true);

    const url = buildSearchUrl(values);
    navigate(url);

    setIsLoading(false);
  };

  const swapCities = () => {
    const from = form.getValues("originLocationCode");
    const to = form.getValues("destinationLocationCode");

    form.setValue("originLocationCode", to, { shouldValidate: true });
    form.setValue("destinationLocationCode", from, { shouldValidate: true });
  };

  const tripType = form.watch("tripType");

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-8 relative">
      {isLoading && (
        <div className="absolute inset-0 z-50 bg-white/80 backdrop-blur-sm flex items-center justify-center">
          <FlightLoader />
        </div>
      )}
      <Card className=" bg-linear-to-br from-primary to-blue-900 text-white shadow-2xl rounded-2xl border-0 overflow-hidden">
        <div className="p-8">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Type de voyage */}
              <div className="mb-6">
                <FormField
                  control={form.control}
                  name="tripType"
                  render={({ field }) => (
                    <FormItem>
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <SelectTrigger className="w-48 h-11 border-2 border-gray-100 text-white rounded-lg hover:bg-blue-900/70 transition-all">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {tripTypes.map((trip) => (
                            <SelectItem key={trip.value} value={trip.value}>
                              {trip.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />
              </div>

              {/* Formulaire principal sur une ligne */}
              <div className="flex items-center gap-0 bg-white rounded-xl overflow-hidden shadow-lg mb-6 p-2">
                {/* Ville de départ */}
                <AirportField
                  name="originLocationCode"
                  label="De"
                  form={form}
                  isSearching={isLoading}
                />

                {/* Bouton swap */}
                <div className="flex items-center justify-center -mx-4 z-10">
                  <Button
                    type="button"
                    onClick={swapCities}
                    className="w-10 h-10 bg-white border-2 text-primary mt-8 rounded-full flex items-center justify-center hover:bg-blue-50 transition-all shadow-md"
                  >
                    <ArrowLeftRight className="w-4 h-4 text-primary" />
                  </Button>
                </div>

                {/* Ville d'arrivée */}
                <AirportField
                  name="destinationLocationCode"
                  label="Vers"
                  form={form}
                  isSearching={isLoading}
                />

                {/* Date de départ */}
                <DateField form={form} name="departureDate" label="Départ" />

                {/* Date de retour */}
                {tripType !== TripType.ONE_WAY && (
                  <DateField
                    form={form}
                    name="returnDate"
                    label="Retour"
                    tripType={tripType}
                  />
                )}

                {/* Voyageurs et classe */}
                <PassengerClassPopover form={form} />
              </div>

              {/* Options additionnelles */}
              <div className="flex items-center gap-6 text-sm">
                <FormField
                  control={form.control}
                  name="nearbyAirportsFrom"
                  render={({ field }) => (
                    <FormItem className="flex items-center gap-2 space-y-0">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          className="rounded border-gray-300"
                        />
                      </FormControl>
                      <Label className="">Aéroports voisins (départ)</Label>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="nearbyAirportsTo"
                  render={({ field }) => (
                    <FormItem className="flex items-center gap-2 space-y-0">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          className="rounded border-gray-300"
                        />
                      </FormControl>
                      <Label className="">Aéroports voisins (arrivée)</Label>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="directFlights"
                  render={({ field }) => (
                    <FormItem className="flex items-center gap-2 space-y-0">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          className="rounded border-gray-300"
                        />
                      </FormControl>
                      <Label className="">Vols directs</Label>
                    </FormItem>
                  )}
                />
              </div>

              {/* Bouton de recherche */}
              <Button
                type="submit"
                className="w-full h-14 text-lg font-semibold bg-white text-primary hover:bg-blue-50 transition-all rounded-xl shadow-lg"
                disabled={isLoading}
              >
                {isLoading ? "Recherche en cours..." : "Rechercher des vols"}
              </Button>
            </form>
          </Form>
        </div>
      </Card>
    </div>
  );
}
