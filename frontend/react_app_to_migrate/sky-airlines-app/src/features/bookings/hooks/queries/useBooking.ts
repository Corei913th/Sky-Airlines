import { useMutation, useQuery } from "@tanstack/react-query"
import { useNavigate } from "react-router-dom"
import { CompleteBookingResponse, ConfirmBookingPayload, Booking } from "../../types/booking.type"
import { bookingService } from "../../services/BookingService"
import { BOOKINGS } from "@/constants/queries.constants"
import { toast } from "sonner";

export const useCreateBooking = () => {
  const navigate = useNavigate()

  return useMutation({
    mutationFn: async (bookingData: ConfirmBookingPayload): Promise<CompleteBookingResponse> => {
      const response = await bookingService.createBooking(bookingData)

      if (!response) {
        throw new Error('Erreur lors de la création de réservation')
      }

      return response
    },
    onSuccess: (data: CompleteBookingResponse) => {

      toast.success(`Réservation confirmée ! PNR: ${data.booking.pnr}`, {
        description: `Email envoyé avec ${data.tickets.length} billet(s)`
      })


      navigate("/booking/confirmation", {
        state: {
          booking: data.booking,
          tickets: data.tickets,
          bookingId: data.booking.id
        },
        replace: true
      })
    },
    onError: (error: unknown) => {

      console.error("Erreur réservation:", error)

      toast.error((error as Error).message || "Erreur lors de la réservation", {
        description: "Vérifiez vos informations et réessayez"
      })
    },
    retry: false,
  })
}

// Hook spécialisé pour la confirmation de réservation
export const useBookingConfirmation = () => {
  const mutation = useCreateBooking()

  const confirmBooking = async (bookingData: ConfirmBookingPayload) => {
    return mutation.mutateAsync(bookingData)
  }

  return {
    confirmBooking,
    isLoading: mutation.isPending,
    isSuccess: mutation.isSuccess,
    isError: mutation.isError,
    error: mutation.error,
    reset: mutation.reset,
    bookingData: mutation.data
  }
}

// Hook utilitaire pour vérifier le statut d'une réservation
/*export const useBookingStatus = (bookingId?: string) => {
  return useMutation({
    mutationFn: async (id: string) => {
      // Ici on pourrait appeler un endpoint pour vérifier le statut
      // Pour l'instant, on simule
      return { status: 'CONFIRMED', bookingId: id }
    },
    enabled: !!bookingId
  })
}*/

export const useUserBookings = () => {
  return useQuery<Booking[], Error>({
    queryKey: [BOOKINGS.userBookings],
    queryFn: () => bookingService.getUserBookings(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}