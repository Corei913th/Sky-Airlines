import { CONTACT_EMAIL, CONTACT_PHONE } from '../../legal-contact';
import type { LegalDocumentText } from '../../legal-document';

export const text: LegalDocumentText = {
  title: "Terms of sale",
  sections: [
    {
      heading: "Purpose",
      paragraphs: [
        "Sky Airlines sells flight tickets online. These terms apply to every purchase made on this site.",
        "Sky Airlines is an intermediary: the flight is operated by the airline named on the ticket, under its own conditions of carriage.",
      ],
    },
    {
      heading: "Price",
      paragraphs: [
        "Prices include our service fee. You are charged in CFA francs; a display in euros is indicative. The price is confirmed before payment; if it changed, the new one is shown and nothing is charged without your agreement.",
      ],
    },
    {
      heading: "Booking and payment",
      paragraphs: [
        "You pay by MTN Mobile Money, Orange Money or bank card through our provider NotchPay. We never see or keep your card details.",
        "An offer expires: without payment in the time shown, the booking is dropped. The e-ticket is e-mailed once the payment is received and the airline has confirmed the order.",
      ],
    },
    {
      heading: "Ticket that cannot be issued",
      paragraphs: [
        "If we receive your payment but the ticket cannot be issued, we refund what you paid.",
      ],
    },
    {
      heading: "Cancellation and refund",
      paragraphs: [
        "An unpaid booking can be cancelled free of charge, except while a payment is under way.",
        "To cancel an issued ticket, contact us. What can be refunded depends on the airline’s fare rules: it may be partial or nothing. We tell you what happens to our service fee before any cancellation.",
        "Refunds go back to the means of payment used, as soon as the airline has refunded us.",
      ],
    },
    {
      heading: "Your duties",
      paragraphs: [
        "Travellers’ names must match their identity documents exactly. You are responsible for the passports, visas and health formalities the trip requires.",
      ],
    },
    {
      heading: "Contact us",
      paragraphs: [
        `For any question or complaint: ${CONTACT_EMAIL} · ${CONTACT_PHONE}.`,
      ],
    },
    {
      heading: "Law and courts",
      paragraphs: [
        "These terms are governed by the law of Cameroon, including law no. 2010/021 of 21 December 2010 on electronic commerce and framework law no. 2011/012 of 6 May 2011 on consumer protection.",
        "Failing an amicable settlement, the courts of Cameroon have jurisdiction, without depriving consumers of the protection the law gives them.",
      ],
    },
  ],
};
