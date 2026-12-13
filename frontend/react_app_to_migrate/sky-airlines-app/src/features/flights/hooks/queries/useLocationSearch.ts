import { useQuery } from "@tanstack/react-query"
import { locationService } from "../../services/locationService"
import { LOCATIONS } from "@/constants/queries.constants"




export const useLocationSearch = (locationName: string | undefined) => {
  return useQuery({
    queryKey: LOCATIONS.default.concat(locationName ?? ""),
    queryFn: ({ queryKey }) => locationService.getCityAirports(queryKey[1]),
    staleTime: Infinity,
    enabled: Boolean(locationName && locationName.length >= 2),
    retry: false, // Ne pas retry automatiquement en cas d'erreur
  })
}