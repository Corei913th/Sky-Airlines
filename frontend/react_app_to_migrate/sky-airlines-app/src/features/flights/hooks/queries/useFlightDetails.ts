import { useQuery } from "@tanstack/react-query"
import { flightService } from "../../services/FlightService"
import { FLIGHTS } from "@/constants/queries.constants"


export const useFlightDetails = (flightId: string | undefined) => {
  return useQuery({
    queryKey: FLIGHTS.getFlightDetails.concat(flightId || ""),
    queryFn: () => flightService.getFlightDetails(flightId!),
    staleTime: 5 * 60 * 1000, // 5 minutes
    enabled: Boolean(flightId),
    retry: false,
  })
}
