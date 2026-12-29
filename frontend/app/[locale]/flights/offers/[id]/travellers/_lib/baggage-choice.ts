import type { BaggageOption, OfferBaggage } from '@sky-airlines/contracts';

export type BagChoice = { serviceId: string; quantity: number };

export const hasBaggage = (baggage: OfferBaggage | undefined) =>
  Boolean(baggage?.included.length || baggage?.options.length);

export const quantityOf = (chosen: BagChoice[], serviceId: string) =>
  chosen.find((bag) => bag.serviceId === serviceId)?.quantity ?? 0;

export function withQuantity(chosen: BagChoice[], serviceId: string, quantity: number) {
  const others = chosen.filter((bag) => bag.serviceId !== serviceId);
  return quantity > 0 ? [...others, { serviceId, quantity }] : others;
}

/** The chosen options that are still sold, never above what the airline allows. */
export const chosenBags = (options: BaggageOption[], chosen: BagChoice[]) =>
  options.flatMap((option) => {
    const quantity = Math.min(quantityOf(chosen, option.serviceId), option.maxQuantity);
    return quantity > 0 ? [{ option, quantity }] : [];
  });
