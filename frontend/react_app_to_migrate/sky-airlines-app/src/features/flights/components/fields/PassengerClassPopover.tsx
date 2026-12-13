import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { CheckCircle2 } from "lucide-react";
import { TravelClass } from "../../types/flight.type";
import { travelClasses } from "../../constants/flight.constants";

type Props = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  form: any;
};

export function PassengerClassPopover({ form }: Props) {
  const adults = (form.watch("adults") as unknown) as number;
  const children = (form.watch("children") as unknown) as number;
  const infants = (form.watch("infants") as unknown) as number;
  const travelClass = (form.watch("travelClass") as unknown) as string;

  const getTravelClassName = (cls: string) => {
    if (cls === TravelClass.ECONOMY) return "ECONOMY";
    if (cls === TravelClass.PREMIUM) return "PREMIUM";
    if (cls === TravelClass.BUSINESS) return "BUSINESS";
    return "FIRST";
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="flex-1 px-6 py-5 text-left hover:bg-gray-50 transition-colors"
        >
          <Label className="text-xs font-semibold text-gray-600 mb-1 block">
            Voyageurs et classe
          </Label>
          <div className="text-gray-900 font-medium text-lg">
            {adults + children + infants} voyageurs, {getTravelClassName(travelClass)}
          </div>
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-96 p-5" align="end">
        <div className="space-y-5">
          <div className="flex flex-col gap-2">
            <Label className="text-sm font-semibold text-gray-700 mb-3 block">
              Passagers
            </Label>

            {/* Adults */}
            <div className="flex items-center justify-between">
              <span className="text-gray-700">Adultes</span>
              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    form.setValue("adults", Math.max(1, form.getValues("adults") - 1))
                  }
                  className="w-8 h-8 rounded-full"
                >
                  -
                </Button>
                <span className="w-8 text-center font-semibold">{adults}</span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    form.setValue("adults", Math.min(9, form.getValues("adults") + 1))
                  }
                  className="w-8 h-8 rounded-full"
                >
                  +
                </Button>
              </div>
            </div>

            {/* Children */}
            <div className="flex items-center justify-between">
              <span className="text-gray-700">Enfants</span>
              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    form.setValue("children", Math.max(0, form.getValues("children") - 1))
                  }
                  className="w-8 h-8 rounded-full"
                >
                  -
                </Button>
                <span className="w-8 text-center font-semibold">{children}</span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    form.setValue("children", Math.min(9, form.getValues("children") + 1))
                  }
                  className="w-8 h-8 rounded-full"
                >
                  +
                </Button>
              </div>
            </div>

            {/* Infants */}
            <div className="flex items-center justify-between">
              <span className="text-gray-700">Bébés</span>
              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    form.setValue("infants", Math.max(0, form.getValues("infants") - 1))
                  }
                  className="w-8 h-8 rounded-full"
                >
                  -
                </Button>
                <span className="w-8 text-center font-semibold">{infants}</span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    form.setValue("infants", Math.min(9, form.getValues("infants") + 1))
                  }
                  className="w-8 h-8 rounded-full"
                >
                  +
                </Button>
              </div>
            </div>
          </div>

          <div className="border-t pt-4">
            <Label className="text-sm font-semibold text-gray-700 mb-3 block">
              Classe de voyage
            </Label>
            <div className="space-y-2">
              {travelClasses.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => form.setValue("travelClass", option.value)}
                  className={`w-full px-4 py-3 rounded-lg text-left transition-all ${
                    travelClass === option.value
                      ? "bg-blue-50 border-2 border-blue-500 text-blue-700"
                      : "bg-white border-2 border-gray-200 text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{option.label}</span>
                    {travelClass === option.value && (
                      <CheckCircle2 className="w-4 h-4 text-blue-500" />
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

export default PassengerClassPopover;
