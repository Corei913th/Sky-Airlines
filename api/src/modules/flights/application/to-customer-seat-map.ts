import type {
  CabinElement as CustomerElement,
  SeatMap as CustomerSeatMap,
} from '@sky-airlines/contracts';
import type { CabinElement, SeatMap } from '../domain/seat-map';
import { customerPrice } from './customer-price';

export function toCustomerSeatMap({ cabins, ...map }: SeatMap): CustomerSeatMap {
  return {
    ...map,
    cabins: cabins.map((cabin) => ({
      ...cabin,
      rows: cabin.rows.map((row) => ({
        sections: row.sections.map((section) => section.map(toCustomerElement)),
      })),
    })),
  };
}

function toCustomerElement(element: CabinElement): CustomerElement {
  if (element.type !== 'seat') return element;
  return {
    ...element,
    options: element.options.map(({ price, ...option }) => ({
      ...option,
      total: customerPrice(price).total,
    })),
  };
}
