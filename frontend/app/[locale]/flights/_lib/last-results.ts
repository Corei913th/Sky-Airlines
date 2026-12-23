import { ROUTES } from '@/constants/routes';

const KEY = 'last-results';

/** Keeps the address of the list on screen (search, filters, page) for this tab. */
export function rememberResults() {
  sessionStorage.setItem(KEY, `${ROUTES.flights}${window.location.search}`);
}

/** The list last seen in this tab, or null when the visitor never saw one. */
export const lastResults = () => sessionStorage.getItem(KEY);
