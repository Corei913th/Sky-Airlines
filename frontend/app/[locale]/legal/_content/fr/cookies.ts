import type { LegalDocumentText } from '../../legal-document';

export const text: LegalDocumentText = {
  title: "Cookies",
  sections: [
    {
      heading: "Ce que nous utilisons",
      paragraphs: [
        "Uniquement ce qui est nécessaire au fonctionnement du site : un cookie de session pour rester connecté, un cookie pour retenir votre langue, et le stockage de votre navigateur pour vos préférences d’affichage (thème, devise) et, le temps de l’onglet, pour les voyageurs en cours de saisie.",
      ],
    },
    {
      heading: "Ni publicité ni mesure d’audience",
      paragraphs: [
        "Ce site ne dépose aucun cookie publicitaire ou de mesure d’audience : aucun consentement ne vous est donc demandé.",
      ],
    },
    {
      heading: "Paiement",
      paragraphs: [
        "La page de paiement par carte appartient à NotchPay, qui applique sa propre politique de cookies.",
      ],
    },
  ],
};
