import type { FlightSegment } from '@sky-airlines/contracts';

export const routeOf = ({ origin, destination }: FlightSegment) => `${origin} → ${destination}`;
