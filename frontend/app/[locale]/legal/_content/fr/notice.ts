import type { LegalDocumentText } from '../../legal-document';

export const text: LegalDocumentText = {
  title: "Mentions légales",
  sections: [
    {
      heading: "Éditeur",
      paragraphs: [
        "[Raison sociale à compléter], [forme juridique], au capital de [montant].",
        "Siège : [adresse à compléter]. RCCM : [numéro]. Numéro de contribuable : [numéro].",
        "Directeur de la publication : [nom à compléter]. Contact : [e-mail et téléphone à compléter].",
      ],
    },
    {
      heading: "Hébergement",
      paragraphs: [
        "[Nom, adresse et téléphone de l’hébergeur à compléter.]",
      ],
    },
    {
      heading: "Propriété intellectuelle",
      paragraphs: [
        "Les textes, images et logos du site ne peuvent pas être réutilisés sans autorisation. Les marques des compagnies aériennes et des moyens de paiement appartiennent à leurs propriétaires.",
      ],
    },
  ],
};
