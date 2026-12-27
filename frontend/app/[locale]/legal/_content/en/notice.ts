import type { LegalDocumentText } from '../../legal-document';

export const text: LegalDocumentText = {
  title: "Legal notice",
  sections: [
    {
      heading: "Publisher",
      paragraphs: [
        "[Company name to be completed], [legal form], with a capital of [amount].",
        "Registered office: [address to be completed]. Trade register (RCCM): [number]. Taxpayer number: [number].",
        "Publication director: [name to be completed]. Contact: [e-mail and phone to be completed].",
      ],
    },
    {
      heading: "Hosting",
      paragraphs: [
        "[Name, address and phone of the host to be completed.]",
      ],
    },
    {
      heading: "Intellectual property",
      paragraphs: [
        "The texts, images and logos of the site may not be reused without permission. Airline and payment brands belong to their owners.",
      ],
    },
  ],
};
