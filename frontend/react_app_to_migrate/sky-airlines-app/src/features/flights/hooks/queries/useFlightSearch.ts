import { useQuery } from "@tanstack/react-query"
import { flightService } from "../../services/FlightService"
import { FLIGHTS } from "@/constants/queries.constants"
import { searchFlightDTO } from "../../schemas/flightSchema"


export const useFlightSearch = (searchParams: searchFlightDTO | null) => {
  return useQuery({
    queryKey: FLIGHTS.searchFlights.concat(JSON.stringify(searchParams)),
    queryFn: () => flightService.getFligthOffer(searchParams!),
    staleTime: 5 * 60 * 1000, // 5 minutes
    enabled: Boolean(searchParams),
    retry: false,
  })
}
