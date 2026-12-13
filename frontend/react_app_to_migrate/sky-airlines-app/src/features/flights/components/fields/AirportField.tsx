import { useState, useRef, useEffect } from "react";
import { Input } from "@/components/ui/input";
import {
  FormField,
  FormItem,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Label } from "@/components/ui/label";
import { useAirportSearch } from "../../hooks/useAirportSearch";
import { Airport } from "../../types/flight.type";
import { UseFormReturn } from "react-hook-form";
import CityAirportAutosuggest from "../CityAirportAutosuggest";

type Props = {
  name: string;
  label: string;
  form: UseFormReturn<any>;
  isSearching: boolean;
};

export function AirportField({ name, label, form, isSearching }: Props) {
  const value = form.watch(name);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [displayValue, setDisplayValue] = useState("");
  const [selectedAirport, setSelectedAirport] = useState<{
    iataCode: string;
    cityName: string;
  } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  const {
    items,
    searchPage,
    loading,
    page,
    total,
    hasNext,
    hasPrev,
    apiRestricted,
  } = useAirportSearch(value);

  // Ouvrir les suggestions seulement au focus avec une valeur
  const handleInputFocus = () => {
    if (displayValue && displayValue.length >= 2) {
      setShowSuggestions(true);
    }
  };

  // Synchroniser displayValue avec l'aéroport sélectionné
  useEffect(() => {
    if (selectedAirport && selectedAirport.iataCode === value) {
      // Si on a un aéroport sélectionné et que la valeur correspond, afficher le nom
      setDisplayValue(selectedAirport.cityName);
    } else if (value && value.length === 3) {
      // Si c'est un code IATA mais pas dans selectedAirport, chercher dans les items actuels
      const foundAirport = items.find((airport) => airport.iataCode === value);
      if (foundAirport) {
        setSelectedAirport({
          iataCode: value,
          cityName: foundAirport.cityName,
        });
        setDisplayValue(foundAirport.cityName);
      } else {
        // Cas rare : on a un code IATA mais pas d'aéroport correspondant
        // Afficher le code IATA temporairement, mais idéalement ça ne devrait pas arriver
        setDisplayValue(value);
      }
    } else {
      // Valeur normale saisie par l'utilisateur
      setDisplayValue(value || "");
      // Réinitialiser la sélection si l'utilisateur tape quelque chose de différent
      if (selectedAirport && value !== selectedAirport.cityName) {
        setSelectedAirport(null);
      }
    }
  }, [value, items, selectedAirport]);

  // Fermer les suggestions quand on clique ailleurs
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        inputRef.current &&
        suggestionsRef.current &&
        !inputRef.current.contains(event.target as Node) &&
        !suggestionsRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (airport: Airport) => {
    // Garder le code IATA dans le formulaire pour la soumission
    form.setValue(name, airport.iataCode, { shouldValidate: true });
    // Mémoriser l'aéroport sélectionné pour l'affichage
    setSelectedAirport({
      iataCode: airport.iataCode,
      cityName: airport.cityName,
    });
    // Afficher le nom complet dans l'input pour une meilleure UX
    setDisplayValue(airport.cityName);
    setShowSuggestions(false);
  };

  return (
    <FormField
      control={form.control}
      name={name}
      render={() => (
        <FormItem className="flex-1 relative">
          <Label className="text-xs font-semibold text-gray-600 mt-3 block">
            {label}
          </Label>

          <FormControl>
            <div className="relative">
              <Input
                ref={inputRef}
                placeholder="Ville ou aéroport"
                disabled={isSearching}
                autoComplete="off"
                className="pl-5 ring-0 text-gray-600 border-0"
                value={displayValue}
                onFocus={handleInputFocus}
                onChange={(e) => {
                  const newValue = e.target.value;
                  setDisplayValue(newValue);
                  form.setValue(name, newValue);

                  // Réinitialiser la sélection si l'utilisateur modifie la valeur
                  if (
                    selectedAirport &&
                    newValue !== selectedAirport.cityName
                  ) {
                    setSelectedAirport(null);
                  }

                  // Ouvrir les suggestions si on tape assez de caractères
                  if (newValue.length >= 2) {
                    setShowSuggestions(true);
                  } else {
                    setShowSuggestions(false);
                  }
                }}
              />

              {showSuggestions && (
                <div
                  ref={suggestionsRef}
                  className="fixed z-9999 mt-1 bg-white rounded-lg shadow-lg border border-gray-200"
                  style={{
                    top: inputRef.current
                      ? inputRef.current.getBoundingClientRect().bottom + 4
                      : "auto",
                    left: inputRef.current
                      ? inputRef.current.getBoundingClientRect().left
                      : "auto",
                    width: inputRef.current
                      ? inputRef.current.getBoundingClientRect().width
                      : "auto",
                  }}
                >
                  <CityAirportAutosuggest
                    searchResults={{
                      items,
                      loading,
                      page,
                      total,
                      hasNext,
                      hasPrev,
                      apiRestricted,
                    }}
                    onSelect={handleSelect}
                    onPageChange={searchPage}
                    open={showSuggestions}
                    onClose={() => setShowSuggestions(false)}
                  />
                </div>
              )}
            </div>
          </FormControl>

          <FormMessage className="text-xs" />
        </FormItem>
      )}
    />
  );
}
