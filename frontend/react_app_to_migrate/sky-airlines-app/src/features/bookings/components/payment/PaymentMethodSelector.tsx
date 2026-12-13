import { PaymentMethod } from "@/features/bookings/types/payment.type";
import { cn } from "@/utils/common";
import { CreditCard, Smartphone, Banknote, CheckCircle2 } from "lucide-react";
import { Label } from "@/components/ui/label";

export function PaymentMethodSelector({ 
  value, 
  onChange 
}: { 
  value: PaymentMethod; 
  onChange: (m: PaymentMethod) => void 
}) {
  const methods = [
    { 
      id: 'card' as PaymentMethod, 
      label: 'Carte bancaire',
      icon: CreditCard,
      description: 'Visa, Mastercard, Amex'
    },
    { 
      id: 'mobile_money' as PaymentMethod, 
      label: 'Mobile Money',
      icon: Smartphone,
      description: 'MTN, Orange Money'
    },
    { 
      id: 'cash' as PaymentMethod, 
      label: 'Espèces',
      icon: Banknote,
      description: 'Paiement en agence'
    },
  ];

  return (
    <div className="space-y-2">
      <Label className="text-sm font-semibold">
        Choisissez votre mode de paiement
      </Label>
      <div className="grid sm:grid-cols-3 gap-2">
        {methods.map((method) => {
          const Icon = method.icon;
          const isSelected = value === method.id;
          
          return (
            <button
              key={method.id}
              type="button"
              onClick={() => onChange(method.id)}
              className={cn(
                "relative p-2 rounded-xl border-2 transition-all text-left",
                "hover:border-primary/50 hover:shadow-md",
                isSelected 
                  ? "border-primary bg-primary/5 shadow-md" 
                  : "border-border bg-card"
              )}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className={cn(
                    "w-8 h-8 rounded-lg flex items-center justify-center",
                    isSelected ? "bg-primary/10" : "bg-muted"
                  )}>
                    <Icon className={cn(
                      "w-4 h-4",
                      isSelected ? "text-primary" : "text-muted-foreground"
                    )} />
                  </div>
                  {isSelected && (
                    <CheckCircle2 className="w-4 h-4 text-primary" />
                  )}
                </div>
                <div>
                  <p className={cn(
                    "font-semibold mb-0.5 text-sm",
                    isSelected ? "text-foreground" : "text-foreground"
                  )}>
                    {method.label}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {method.description}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
