import { CONTACT_EMAIL, CONTACT_PHONE } from '../../legal-contact';
import type { LegalDocumentText } from '../../legal-document';

export const text: LegalDocumentText = {
  title: "Conditions générales de vente",
  sections: [
    {
      heading: "Objet",
      paragraphs: [
        "Sky Airlines vend en ligne des billets d’avion. Ces conditions s’appliquent à tout achat fait sur ce site.",
        "Sky Airlines est un intermédiaire : le transport est assuré par la compagnie aérienne indiquée sur le billet, selon ses propres conditions de transport.",
      ],
    },
    {
      heading: "Prix",
      paragraphs: [
        "Les prix comprennent nos frais de service. Ils sont débités en francs CFA ; un affichage en euros est indicatif. Le prix est confirmé avant le paiement ; s’il a changé, le nouveau prix vous est présenté et rien n’est débité sans votre accord.",
      ],
    },
    {
      heading: "Réservation et paiement",
      paragraphs: [
        "Le paiement se fait par MTN Mobile Money, Orange Money ou carte bancaire, via notre prestataire NotchPay. Nous ne voyons ni ne conservons les données de votre carte.",
        "Une offre expire : sans paiement dans le délai affiché, la réservation est abandonnée. Le billet électronique est envoyé par e-mail une fois le paiement reçu et la commande confirmée par la compagnie.",
      ],
    },
    {
      heading: "Billet impossible à émettre",
      paragraphs: [
        "Si votre paiement est reçu mais que le billet ne peut pas être émis, nous vous remboursons la somme payée.",
      ],
    },
    {
      heading: "Annulation et remboursement",
      paragraphs: [
        "Une réservation non payée s’annule sans frais, sauf pendant qu’un paiement est en cours.",
        "Pour annuler un billet émis, contactez-nous. Le montant remboursable dépend des règles tarifaires de la compagnie : il peut être partiel ou nul. Le sort de nos frais de service vous est indiqué avant toute annulation.",
        "Le remboursement est fait par le moyen de paiement utilisé, dès que la compagnie nous a remboursés.",
      ],
    },
    {
      heading: "Vos obligations",
      paragraphs: [
        "Les noms des voyageurs doivent être exactement ceux de leurs pièces d’identité. Vous êtes responsable des passeports, visas et formalités de santé exigés pour le voyage.",
      ],
    },
    {
      heading: "Nous contacter",
      paragraphs: [
        `Pour toute question ou réclamation : ${CONTACT_EMAIL} · ${CONTACT_PHONE}.`,
      ],
    },
    {
      heading: "Droit applicable et juridiction",
      paragraphs: [
        "Ces conditions sont régies par le droit camerounais, notamment la loi n° 2010/021 du 21 décembre 2010 sur le commerce électronique et la loi-cadre n° 2011/012 du 6 mai 2011 sur la protection du consommateur.",
        "En cas de litige, et à défaut d’accord amiable, les tribunaux camerounais sont compétents, sans priver le consommateur des protections que la loi lui accorde.",
      ],
    },
  ],
};
