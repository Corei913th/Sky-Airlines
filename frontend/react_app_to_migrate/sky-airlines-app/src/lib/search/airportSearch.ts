import { baseHttpClient } from "../baseHttpClient";

export type Airport = {
  city: string;
  airportName: string;
  iataCode: string;
  country: string;
};

const PAGE_SIZE_DEFAULT = 10;

// Basic normalize: lowercase + remove diacritics + trim
const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .trim();

// Lightweight fuzzy score: exact > startsWith > includes; also handle typos with simple distance <=1
const score = (target: string, query: string) => {
  if (!query) return 0;
  const t = normalize(target);
  const q = normalize(query);
  if (t === q) return 100;
  if (t.startsWith(q)) return 80;
  if (t.includes(q)) return 60;
  // small typo tolerance
  if (Math.abs(t.length - q.length) <= 1 && levenshtein1(t, q) <= 1) return 50;
  return 0;
};

function levenshtein1(a: string, b: string) {
  const m = a.length, n = b.length;
  const dp = new Array(n + 1).fill(0);
  for (let j = 0; j <= n; j++) dp[j] = j;
  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const tmp = dp[j];
      dp[j] = a[i - 1] === b[j - 1] ? prev : 1 + Math.min(prev, dp[j - 1], dp[j]);
      prev = tmp;
    }
  }
  return dp[n];
}

async function fetchFromApiBackend(query: string, signal?: AbortSignal): Promise<Airport[]> {
  if (!query) return [];
  try {
    // Utilise ton backend pour la recherche d'aéroports
    try {
      const { data } = await baseHttpClient.get("/locations/search", { params: { keyword: query, subType: "CITY" }, signal });
      const list = Array.isArray(data) ? data : [];
      return list
        .map((a: unknown) => {
          const obj = a as Record<string, unknown>;
          const city = String(obj.city ?? obj.region ?? "");
          const airportName = String(obj.name ?? obj.airport ?? "");
          const iataCode = String((obj.iata ?? obj.iata_code ?? "")).toUpperCase();
          const country = String(obj.country ?? obj.country_code ?? "");
          return { city, airportName, iataCode, country } as Airport;
        })
        .filter((a: Airport) => a.iataCode && a.airportName);
    } catch (err) {
      // If API returns the premium-only error, surface a sentinel so caller can react.
      const e = err as unknown as { response?: { data?: { error?: unknown } }; message?: unknown };
      const msg = (e.response && e.response.data && e.response.data.error) || e.message;
      if (typeof msg === "string" && msg.includes("Advanced search parameters")) {
        throw new Error("API_RESTRICTED");
      }
      // otherwise swallow and fallback to local
    }
    // fallback to local if API is not available
    const mod = await import("@/data/airports.sample.json");
    const localList: Airport[] = mod.default || mod;
    const q = normalize(query);
    return localList.filter(a => {
      return (
        normalize(a.city).includes(q) ||
        normalize(a.airportName).includes(q) ||
        normalize(a.iataCode).includes(q)
      );
    });
  } catch {
    return [];
  }
}

async function fetchFromLocal(query: string): Promise<Airport[]> {
  const mod = await import("@/data/airports.sample.json");
  const list: Airport[] = mod.default || mod;
  if (!query) return list;
  const q = normalize(query);
  return list.filter(a => {
    return (
      normalize(a.city).includes(q) ||
      normalize(a.airportName).includes(q) ||
      normalize(a.iataCode).includes(q)
    );
  });
}

export type SearchPage = {
  items: Airport[];
  page: number;
  total: number;
  hasNext: boolean;
  hasPrev: boolean;
  // true when the upstream API refused advanced search (premium-only)
  apiRestricted?: boolean;
  // source of the results: 'api' when returned by the remote API, 'local' when from bundled dataset
  source?: "api" | "local";
};

export async function searchAirports(
  query: string,
  page: number = 1,
  pageSize: number = PAGE_SIZE_DEFAULT,
  opts?: { signal?: AbortSignal; fallbackToLocal?: boolean }
): Promise<SearchPage> {
  const signal = opts?.signal;
  const fallbackToLocal = opts?.fallbackToLocal ?? true;
  let results: Airport[] = [];
  let apiRestricted = false;
  let source: "api" | "local" = "local";

  try {
    const remote = await fetchFromApiBackend(query, signal);
    if (remote && remote.length) {
      results = remote;
      source = "api";
    }
  } catch (err) {
    // detect our sentinel error thrown when API reports premium-only restriction
    if ((err as Error).message === "API_RESTRICTED") {
      apiRestricted = true;
    }
    // otherwise fall back to local
  }

  if ((!results || results.length === 0) && fallbackToLocal) {
    results = await fetchFromLocal(query);
    source = "local";
  }

  // score & sort
  const scored = results
    .map(r => ({
      r, s: Math.max(
        score(r.city, query),
        score(r.airportName, query),
        score(r.iataCode, query)
      )
    }))
    .filter(x => x.s > 0 || !query) // if empty query, show all
    .sort((a, b) => b.s - a.s || a.r.iataCode.localeCompare(b.r.iataCode))
    .map(x => x.r);

  const total = scored.length;
  const start = (page - 1) * pageSize;
  const items = scored.slice(start, start + pageSize);
  return {
    items,
    page,
    total,
    hasNext: start + pageSize < total,
    hasPrev: page > 1,
    apiRestricted,
    source,
  };
}

export function highlightMatch(text: string, query: string): Array<{ text: string; highlight: boolean }> {
  if (!query) return [{ text, highlight: false }];
  const t = text;
  const lower = normalize(t);
  const q = normalize(query);
  const idx = lower.indexOf(q);
  if (idx === -1) return [{ text, highlight: false }];
  return [
    { text: t.slice(0, idx), highlight: false },
    { text: t.slice(idx, idx + q.length), highlight: true },
    { text: t.slice(idx + q.length), highlight: false },
  ];
}
