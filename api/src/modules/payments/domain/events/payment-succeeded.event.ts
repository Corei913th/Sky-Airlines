/** A booking has been paid: it can be confirmed with the supplier. */
export class PaymentSucceeded {
  constructor(readonly bookingId: string) {}
}
