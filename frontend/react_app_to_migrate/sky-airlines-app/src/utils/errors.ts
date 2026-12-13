import { AxiosError } from "axios";
import { toast } from "sonner";
import type { Response } from "@/types/api.type";


export const refractHttpError = (error: unknown): Response => {
  let title = "SERVER ERROR";
  let message =
    "Une erreur est survenue. Si elle persiste, contactez le support";


  if (error instanceof AxiosError) {
    // Essayer différents formats de message d'erreur
    if (error.response?.data?.message) {
      message = error.response.data.message;
    } else if (error.response?.data?.error) {
      message = error.response.data.error;
    } else if (error.response?.data?.errors && Array.isArray(error.response.data.errors)) {
      // Pour les erreurs de validation multiples
      message = error.response.data.errors.join(', ');
    } else if (typeof error.response?.data === 'string') {
      message = error.response.data;
    } else if (error.message) {
      message = error.message;
    }

    // Gestion spécifique des codes d'erreur HTTP
    const status = error.status || error.response?.status;

    switch (status) {
      case 400:
        title = "DONNÉES INVALIDES";
        if (!message || message === "Une erreur est survenue. Si elle persiste, contactez le support") {
          message = "Les données saisies sont invalides. Vérifiez vos informations et réessayez.";
        }
        break;

      case 401:
      case 403:
        title = "AUTHENTIFICATION";
        message = "Vous n'êtes pas autorisé à effectuer cette action.";
        break;

      case 404:
        title = "RESSOURCE NON TROUVÉE";
        message = "La ressource demandée n'existe pas.";
        break;

      case 422:
        title = "DONNÉES INVALIDES";
        message = message || "Les données saisies ne respectent pas les règles de validation.";
        break;

      case 429:
        title = "TROP DE REQUÊTES";
        message = "Trop de requêtes ont été effectuées. Veuillez patienter avant de réessayer.";
        break;

      case 500:
        title = "ERREUR SERVEUR";
        message = "Une erreur interne du serveur s'est produite. Veuillez réessayer plus tard.";
        break;
    }

    // Gestion des erreurs réseau
    if (error.code === "ERR_NETWORK") {
      title = "ERREUR RÉSEAU";
      message = "Vérifiez votre connexion internet et réessayez";
    }

    // Gestion des erreurs de timeout
    if (error.code === "ECONNABORTED") {
      title = "TIMEOUT";
      message = "La requête a pris trop de temps. Vérifiez votre connexion et réessayez.";
    }
  }

  const isProduction = import.meta.env.REACT_APP_NODE_ENV === "production";

  if (!isProduction) {
    console.error(title, message, error);
  }

  toast.error(title, {
    description: message,
  });

  return {
    success: false,
    message,
    data: null,
  };
};


export const getErrorMessage = (error: unknown, fallbackMessage: string = 'Une erreur inattendue s\'est produite'): string => {
  if (error instanceof Error) {
    return error.message;
  }
  return fallbackMessage;
};


export const handleMutationError = (error: unknown, fallbackMessage: string = 'Une erreur s\'est produite') => {
  const message = getErrorMessage(error, fallbackMessage);
  toast.error(message);
  return message;
};

// Fonction spécialisée pour les erreurs de recherche de vol
export const handleFlightSearchError = (error: unknown, searchParams?: any): Response => {
  if (error instanceof AxiosError) {
    const status = error.status || error.response?.status;

    // Pour les erreurs 400 lors de la recherche de vol, essayer d'analyser les paramètres
    if (status === 400 && searchParams) {
      let specificMessage = "Erreur dans les paramètres de recherche";

      // Vérifier les dates
      if (searchParams.departureDate) {
        const depDate = new Date(searchParams.departureDate);
        const now = new Date();

        if (depDate < now) {
          specificMessage = "La date de départ ne peut pas être dans le passé.";
        } else if (depDate > new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000)) {
          specificMessage = "La date de départ ne peut pas être plus d'un an dans le futur.";
        }
      }

      // Vérifier les codes IATA
      if (searchParams.originLocationCode && searchParams.originLocationCode.length !== 3) {
        specificMessage = "Le code de l'aéroport de départ doit contenir exactement 3 caractères.";
      } else if (searchParams.destinationLocationCode && searchParams.destinationLocationCode.length !== 3) {
        specificMessage = "Le code de l'aéroport d'arrivée doit contenir exactement 3 caractères.";
      } else if (searchParams.originLocationCode === searchParams.destinationLocationCode) {
        specificMessage = "L'aéroport de départ et d'arrivée ne peuvent pas être identiques.";
      }

      // Vérifier les passagers
      if (searchParams.adults < 1) {
        specificMessage = "Au moins un adulte doit être sélectionné.";
      } else if ((searchParams.children || 0) + (searchParams.infants || 0) > searchParams.adults * 2) {
        specificMessage = "Le nombre d'enfants et de bébés ne peut pas dépasser deux fois le nombre d'adultes.";
      }

      if (specificMessage !== "Erreur dans les paramètres de recherche") {
        return {
          success: false,
          message: specificMessage,
          data: null,
        };
      }
    }
  }

  // Fallback vers la gestion d'erreur générale
  return refractHttpError(error);
};
