import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Calendar as CalendarIcon } from "lucide-react";
import { FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Label } from "@/components/ui/label";
import { formatShortDate } from "@/utils/common";
import { TripType } from "../../types/flight.type";
import { UseFormReturn, FieldValues, Path } from "react-hook-form";

type Props<T extends FieldValues> = {
  name: Path<T>;
  label: string;
  form: UseFormReturn<T>;
  tripType?: TripType;
};

export function DateField<T extends FieldValues>({
  form,
  name,
  label,
  tripType,
}: Props<T>) {
  const isReturn = (name as string) === "returnDate";
  const shouldDisable = tripType === TripType.ONE_WAY && isReturn;

  if (shouldDisable) return null;

  // Helper: convertir string/Date en Date valide
  const toDate = (value: unknown): Date | undefined => {
    if (value == null) return undefined;
    if (value instanceof Date) {
      return isValidDate(value) ? value : undefined;
    }
    if (typeof value === "string") {
      const parsed = new Date(value);
      return isValidDate(parsed) ? parsed : undefined;
    }
    return undefined;
  };

  // Helper: vérifier si une Date est valide
  const isValidDate = (date: Date): boolean => {
    return date instanceof Date && !isNaN(date.getTime());
  };

  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => {
        // Convertir field.value en Date valide (support string/Date/undefined)
        const selectedDate = toDate(field.value);

        const values = form.getValues();
        const departureDate = toDate(values?.departureDate as unknown);

        return (
          <FormItem className="flex flex-col">
            <Popover>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  className="flex-1 w-full px-6 py-5 text-left hover:bg-gray-50 transition-colors border-r border-gray-200 group"
                >
                  <Label className="text-xs font-semibold text-gray-600 mb-1 block">
                    {label}
                  </Label>
                  <div className="flex items-center gap-2">
                    <CalendarIcon className="h-4 w-4 text-gray-500" />
                    <span className="text-gray-900 font-medium text-lg">
                      {selectedDate
                        ? formatShortDate(selectedDate)
                        : "Date"}
                    </span>
                  </div>
                </button>
              </PopoverTrigger>

              <PopoverContent className="w-auto p-2" align="start" sideOffset={4}>
                <CalendarComponent
                  mode="single"
                  selected={selectedDate}
                  onSelect={(date) => field.onChange(date ?? undefined)}
                  disabled={(date) => {
                    // Rejeter dates invalides ou dans le passé
                    const today = new Date();
                    today.setHours(0, 0, 0, 0);
                    if (date < today) return true;

                    // Retour < départ (si les deux sont valides)
                    if (isReturn && departureDate instanceof Date && isValidDate(departureDate)) {
                      return date < departureDate;
                    }
                    return false;
                  }}
                  initialFocus
                />
              </PopoverContent>
            </Popover>

            <FormMessage className="text-xs" />
          </FormItem>
        );
      }}
    />
  );
}

export default DateField;
