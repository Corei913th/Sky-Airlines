import { CONTACT_EMAIL, CONTACT_PHONE } from '../../legal-contact';
import type { LegalDocumentText } from '../../legal-document';

export const text: LegalDocumentText = {
  title: 'Politique de confidentialité',
  sections: [
    {
      heading: 'Responsable du traitement',
      paragraphs: [
        `Sky Airlines, exploité par un particulier. Contact : ${CONTACT_EMAIL} · ${CONTACT_PHONE}.`,
      ],
    },
    {
      heading: 'Données collectées',
      paragraphs: [
        'Votre compte : nom et adresse e-mail. Vos voyageurs : identité, date de naissance, genre et coordonnées demandées par la compagnie. Vos réservations et paiements. L’adresse IP et le navigateur de chaque connexion, et les journaux techniques nécessaires à la sécurité.',
      ],
    },
    {
      heading: 'Pourquoi',
      paragraphs: [
        'Pour vendre et émettre vos billets, vous envoyer confirmations et rappels, traiter les remboursements, prévenir la fraude et respecter nos obligations comptables.',
      ],
    },
    {
      heading: 'Qui les reçoit',
      paragraphs: [
        'La compagnie aérienne et notre fournisseur de billets (Duffel), notre prestataire de paiement (NotchPay), notre prestataire d’e-mails. Certains sont situés hors du Cameroun. Nous ne vendons pas vos données.',
      ],
    },
    {
      heading: 'Durée de conservation',
      paragraphs: [
        'Tant que votre compte existe. Les réservations et paiements sont gardés aussi longtemps que la loi l’exige pour les comptes.',
      ],
    },
    {
      heading: 'Vos droits',
      paragraphs: [
        `Conformément à la loi n° 2024/017 du 23 décembre 2024 sur la protection des données à caractère personnel, vous pouvez accéder à vos données, les corriger, demander leur suppression ou vous opposer à leur traitement, en écrivant à ${CONTACT_EMAIL}.`,
      ],
    },
    {
      heading: 'Cookies et stockage',
      paragraphs: [
        'Uniquement le nécessaire : un cookie de session pour rester connecté, un cookie pour votre langue, et le stockage de votre navigateur pour vos préférences d’affichage et, le temps de l’onglet, les voyageurs en cours de saisie.',
        'Aucune publicité ni mesure d’audience. La page de paiement par carte appartient à NotchPay, qui applique sa propre politique.',
      ],
    },
  ],
};
