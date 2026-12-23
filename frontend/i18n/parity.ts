import type en from '../messages/en.json';
import type fr from '../messages/fr.json';

// Type check only: a key present in one language and not in the other does not compile.
type Holds<A extends B, B> = [A, B];
export type CataloguesMatch = [Holds<typeof fr, typeof en>, Holds<typeof en, typeof fr>];
