import { CONTACT_EMAIL, CONTACT_PHONE } from '../../legal-contact';
import type { LegalDocumentText } from '../../legal-document';

export const text: LegalDocumentText = {
  title: "Privacy policy",
  sections: [
    {
      heading: "Data controller",
      paragraphs: [
        `Sky Airlines, run by an individual. Contact: ${CONTACT_EMAIL} · ${CONTACT_PHONE}.`,
      ],
    },
    {
      heading: "Data we collect",
      paragraphs: [
        "Your account: name and e-mail address. Your travellers: identity, date of birth, gender and the contact details the airline requires. Your bookings and payments. The IP address and browser of each sign-in, and the technical logs needed for security.",
      ],
    },
    {
      heading: "Why",
      paragraphs: [
        "To sell and issue your tickets, send confirmations and reminders, handle refunds, prevent fraud and meet our accounting duties.",
      ],
    },
    {
      heading: "Who receives it",
      paragraphs: [
        "The airline and our ticket supplier (Duffel), our payment provider (NotchPay), our e-mail provider. Some are outside Cameroon. We do not sell your data.",
      ],
    },
    {
      heading: "How long we keep it",
      paragraphs: [
        "As long as your account exists. Bookings and payments are kept as long as the law requires for accounts.",
      ],
    },
    {
      heading: "Your rights",
      paragraphs: [
        `Under law no. 2024/017 of 23 December 2024 on personal data protection, you may access, correct or ask us to delete your data, or object to its processing, by writing to ${CONTACT_EMAIL}.`,
      ],
    },
    {
      heading: "Cookies and storage",
      paragraphs: [
        "Only what is needed: a session cookie to keep you signed in, a cookie for your language, and your browser’s storage for display preferences and, while the tab is open, the travellers you are typing.",
        "No advertising or audience measurement. The card payment page belongs to NotchPay, which applies its own policy.",
      ],
    },
  ],
};
