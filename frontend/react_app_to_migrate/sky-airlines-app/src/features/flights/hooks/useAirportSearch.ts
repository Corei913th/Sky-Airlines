import { useCallback, useMemo, useRef } from "react";
import { useLocationSearch } from "./queries/useLocationSearch";
import { Airport } from "../types/flight.type";

interface UseAirportSearchOptions {
  limit?: number;
}

const PAGE_SIZE_DEFAULT = 10;

// Normalize: lowercase + remove diacritics + trim
const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .trim();

// Lightweight fuzzy score
const score = (target: string, query: string) => {
  if (!query) return 0;
  const t = normalize(target);
  const q = normalize(query);
  if (t === q) return 100;
  if (t.startsWith(q)) return 80;
  if (t.includes(q)) return 60;
  return 0;
};

// Transformer les données du backend en Airport
const transformBackendToAirport = (item: Record<string, unknown>): Airport => {
  const iataCodes = item.iataCodes as string[] | undefined;
  const iataCode = Array.isArray(iataCodes) && iataCodes.length > 0
    ? iataCodes[0]
    : (item.cityCode as string) || (item.id as string) || "";

  return {
    type: "AIRPORT",
    iataCode,
    name: (item.name as string) || "",
    cityName: (item.name as string) || "",
    country: (item.countryCode as string) || "",
  };
};

export function useAirportSearch(query: string, options?: UseAirportSearchOptions) {
  const limit = options?.limit ?? PAGE_SIZE_DEFAULT;
  const pageRef = useRef(1);

  // Utilise le hook useLocationSearch (qui passe par locationService/backend)
  const { data: rawAirports = [], isPending: loading } = useLocationSearch(query.trim() || undefined);

  // Transformer et paginer côté client
  const state = useMemo(() => {
    if (!rawAirports || !Array.isArray(rawAirports)) {
    return {
      loading,
      items: [],
      page: 1,
      total: 0,
      hasNext: false,
      hasPrev: false,
      apiRestricted: false,
    };
    }

    // Transformer en Airport et scorer
    const airports = (rawAirports as unknown as Record<string, unknown>[]).map(transformBackendToAirport);

    const scored = airports
      .map((r) => ({
        r,
        s: Math.max(
          score(r.cityName ?? "", query),
          score(r.name ?? "", query),
          score(r.iataCode ?? "", query),
        ),
      }))
      .filter((x) => x.s > 0 || !query)
      .sort((a, b) => b.s - a.s || (a.r.iataCode ?? "").localeCompare(b.r.iataCode ?? ""))
      .map((x) => x.r);

    const total = scored.length;
    const page = pageRef.current;
    const start = (page - 1) * limit;
    const items = scored.slice(start, start + limit);

    return {
      loading,
      items,
      page,
      total,
      hasNext: start + limit < total,
      hasPrev: page > 1,
      apiRestricted: false,
    };
  }, [rawAirports, query, limit, loading]);

  const searchPage = useCallback((page: number) => {
    pageRef.current = page;
  }, []);

  return {
    ...state,
    searchPage,
  };
}
