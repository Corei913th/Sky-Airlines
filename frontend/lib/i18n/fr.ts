import type { ErrorCode } from '@sky-airlines/contracts';

// What the API answers, by code. A code added to the contracts and not translated here does not compile.
const errors: Record<ErrorCode | 'NETWORK', string> = {
  NETWORK: 'Connexion impossible. Vérifiez votre accès à internet, puis réessayez.',
  VALIDATION_FAILED:
    'Une information saisie n’est pas acceptée. Relisez chaque champ du formulaire, puis réessayez.',
  UNAUTHENTICATED: 'Votre session a expiré. Reconnectez-vous pour continuer.',
  FORBIDDEN: 'Cette action n’est pas disponible avec votre compte.',
  NOT_FOUND: 'Cet élément est introuvable.',
  CONFLICT: 'Cette action n’est plus possible. Actualisez la page.',
  GONE: 'Cet élément n’est plus disponible.',
  PAYLOAD_TOO_LARGE: 'L’envoi est trop volumineux.',
  REFUSED: 'La demande n’a pas été acceptée.',
  TOO_MANY_REQUESTS: 'Beaucoup de demandes en peu de temps. Patientez une minute, puis réessayez.',
  UNAVAILABLE: 'Le service est momentanément indisponible. Réessayez dans un instant.',
  INTERNAL_ERROR: 'Le service est momentanément indisponible. Réessayez dans un instant.',
  INVALID_CREDENTIALS: 'Email ou mot de passe incorrect.',
  INVALID_LINK:
    'Ce lien est invalide ou a expiré. Demandez-en un nouveau via « Mot de passe oublié ».',
  EMAIL_TAKEN: 'Un compte existe déjà avec cette adresse e-mail.',
  WRONG_PASSWORD: 'Le mot de passe actuel est incorrect.',
  NO_PASSWORD: 'Ce compte n’a pas encore de mot de passe.',
  BOOKING_NOT_FOUND: 'Cette réservation est introuvable.',
  PRICE_CHANGED: 'Le prix a changé.',
  OFFER_GONE: 'Cette offre n’est plus disponible. Relancez une recherche.',
  SEAT_UNAVAILABLE: 'Un siège choisi vient d’être pris. Choisissez-en un autre.',
  BAGGAGE_UNAVAILABLE: 'Un bagage n’est plus disponible. Choisissez à nouveau vos bagages.',
  IDENTITY_DOCUMENTS_REQUIRED:
    'Ce vol exige une pièce d’identité, ce que nous ne prenons pas encore en charge.',
  TRAVELLERS_MISMATCH: 'Les voyageurs ne correspondent pas à la recherche.',
  NOT_PENDING: 'Cette réservation n’est plus en attente.',
  NOT_CONFIRMED: 'Le billet n’est pas encore prêt. Réessayez dans un instant.',
  PASSENGER_NOT_FOUND: 'Ce voyageur est introuvable.',
  PASSENGER_LIMIT: 'Vous avez atteint la limite de 20 voyageurs.',
  PASSENGER_NAME_INVALID:
    'Corrigez le nom de ce voyageur : lettres latines, comme sur le passeport.',
  PASSENGER_INCOMPLETE:
    'Complétez la date de naissance, le genre et la civilité de ce voyageur avant de réserver.',
  ALREADY_PAID: 'Cette réservation est déjà payée.',
  PAYMENT_STARTING: 'Votre paiement se prépare. Réessayez dans un instant.',
  OFFER_EXPIRING: 'Le tarif expire : relancez une recherche.',
  OTHER_METHOD_UNDER_WAY: 'Un paiement est déjà en cours avec un autre moyen.',
  PHONE_REFUSED: 'Ce numéro n’est pas accepté. Vérifiez-le et l’opérateur choisi.',
  PROVIDER_REFUSED: 'Le paiement n’a pas été accepté. Essayez un autre moyen.',
  PAYMENT_IN_PROGRESS: 'Votre paiement est en cours : impossible de changer pour le moment.',
  AMOUNT_TOO_HIGH:
    'Mobile Money est limité à {max} par paiement. Réglez ce montant par carte bancaire.',
  SUPPLIER_REFUSED:
    'La compagnie n’a pas accepté la demande. Vérifiez les informations des voyageurs.',
  SUPPLIER_UNAVAILABLE: 'La compagnie ne répond pas. Réessayez dans un instant.',
  PAYMENTS_UNAVAILABLE: 'Le paiement est momentanément indisponible. Réessayez dans un instant.',
};

// What the screen says when an action fails for no reason worth naming.
const failures = {
  'failed.login': 'La connexion n’a pas abouti. Réessayez dans un instant.',
  'failed.signup': 'L’inscription n’a pas abouti. Réessayez dans un instant.',
  'failed.forgotPassword': 'La demande n’a pas abouti. Réessayez dans un instant.',
  'failed.setPassword': 'L’enregistrement n’a pas abouti. Réessayez dans un instant.',
  'failed.changePassword': 'Le mot de passe n’a pas pu être modifié. Réessayez.',
  'failed.passwordLink': 'Le lien n’a pas pu être envoyé. Réessayez.',
  'failed.saveProfile': 'Vos informations n’ont pas pu être enregistrées. Réessayez.',
  'failed.saveTraveller': 'Le voyageur n’a pas pu être enregistré. Réessayez.',
  'failed.deleteTraveller': 'Le voyageur n’a pas pu être supprimé. Réessayez.',
  'failed.load': 'Réessayez dans un instant.',
  'failed.search': 'Vérifiez votre connexion puis réessayez.',
  'failed.offer': 'Les tarifs changent vite : relancez la recherche.',
  'failed.cancelBooking': 'La réservation n’a pas pu être annulée. Réessayez.',
  'failed.ticket': 'Le billet n’est pas encore prêt. Réessayez dans un instant.',
  'failed.changeMethod': 'Impossible de changer de moyen pour le moment. Réessayez.',
  'failed.payment': 'Le paiement n’a pas pu démarrer. Réessayez dans quelques minutes.',
  'payment.unsureSent':
    'Nous n’avons pas pu confirmer l’envoi de la demande. Si vous recevez une demande sur votre téléphone, validez-la : cette page se met à jour toute seule.',
  'payment.cardRefused':
    'Le paiement par carte n’a pas pu démarrer. Réessayez, ou payez par Mobile Money.',
  'payment.amountRefused':
    'Ce montant n’est pas accepté pour ce moyen de paiement. Essayez un autre moyen.',
  'payment.lowerAmount': 'un montant plus bas',
};

export const fr = { ...errors, ...failures };
