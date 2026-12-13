import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { MobileMoneyDTO, MobileMoneySchema } from '@/features/bookings/schemas/paymentSchema';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Phone, Info } from 'lucide-react';
import { Card } from '@/components/ui/card';

// Logos SVG des opérateurs
const OperatorLogos = {
  MTN: () => (
    <svg className="w-10 h-10" viewBox="0 0 40 40" fill="none">
      <rect width="40" height="40" rx="8" fill="#FFCC00"/>
      <path d="M15 13l5 14 5-14M12 27h16M20 13v14" stroke="#000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  Orange: () => (
    <svg className="w-10 h-10" viewBox="0 0 40 40" fill="none">
      <rect width="40" height="40" rx="8" fill="#FF7900"/>
      <circle cx="20" cy="20" r="8" fill="white"/>
      <circle cx="20" cy="20" r="5" fill="#FF7900"/>
    </svg>
  )
};

export function MobileMoneyForm({ 
  showPreview = false,
  onValid, 
  registerSubmit 
}: { 
  showPreview?: boolean;
  onValid: (data: MobileMoneyDTO) => void; 
  registerSubmit?: (submit: () => void) => void 
}) {
  const { 
    register, 
    handleSubmit, 
    formState: { errors }, 
    setValue, 
    watch 
  } = useForm<MobileMoneyDTO>({
    resolver: zodResolver(MobileMoneySchema),
    mode: 'onChange',
    defaultValues: { provider: 'MTN' }
  });

  useEffect(() => {
    if (registerSubmit) registerSubmit(handleSubmit(onValid));
  }, [handleSubmit, onValid, registerSubmit]);

  const provider = watch('provider');
  const ProviderLogo = OperatorLogos[provider as keyof typeof OperatorLogos];

  return (
    <form className="space-y-6" onSubmit={handleSubmit(onValid)}>
      {showPreview && (
            <div className={`absolute inset-0 rounded-2xl shadow-2xl overflow-hidden ${
              provider === 'MTN' 
                ? 'bg-gradient-to-br from-yellow-400 via-yellow-500 to-yellow-600' 
                : 'bg-gradient-to-br from-orange-500 via-orange-600 to-orange-700'
            }`}>
              <div className="absolute inset-0 opacity-10">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white rounded-full -translate-y-1/2 translate-x-1/2" />
                <div className="absolute bottom-0 left-0 w-40 h-40 bg-white rounded-full translate-y-1/2 -translate-x-1/2" />
              </div>

              <div className="relative h-full p-6 flex flex-col justify-between text-white">
                <div className="flex justify-between items-start">
                  <div>
                    {ProviderLogo && <ProviderLogo />}
                  </div>
                  <div className="text-right">
                    <div className="text-xs opacity-70 uppercase tracking-wide">Mobile Money</div>
                    <div className="text-lg font-bold">{provider}</div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-xs opacity-70 uppercase tracking-wide">
                    Numéro de téléphone
                  </div>
                  <div className="text-xl font-mono font-semibold">
                    {watch('phone') || '+237 6XX XXX XXX'}
                  </div>
                </div>
              </div>
            </div>
          )}

      <div className="space-y-2">
        <Label htmlFor="provider" className="text-sm font-semibold">
          Opérateur Mobile Money
          <span className="text-destructive ml-1">*</span>
        </Label>
        <Select 
          value={provider} 
          onValueChange={(v) => setValue('provider', v as any, { shouldValidate: true })}
        >
          <SelectTrigger className="h-12 w-full">
            <SelectValue placeholder="Choisir un opérateur" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="MTN">
              <div className="flex items-center gap-3">
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none">
                  <rect width="24" height="24" rx="4" fill="#FFCC00"/>
                  <path d="M9 8l3 8 3-8M7 16h10M12 8v8" stroke="#000" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
                <span className="font-medium">MTN Mobile Money</span>
              </div>
            </SelectItem>
            <SelectItem value="Orange">
              <div className="flex items-center gap-3">
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none">
                  <rect width="24" height="24" rx="4" fill="#FF7900"/>
                  <circle cx="12" cy="12" r="5" fill="white"/>
                  <circle cx="12" cy="12" r="3" fill="#FF7900"/>
                </svg>
                <span className="font-medium">Orange Money</span>
              </div>
            </SelectItem>
          </SelectContent>
        </Select>
        {errors.provider && (
          <p className="text-xs text-destructive">{errors.provider.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="phone" className="text-sm font-semibold">
          Numéro de téléphone Mobile Money
          <span className="text-destructive ml-1">*</span>
        </Label>
        <div className="relative">
          <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            id="phone"
            placeholder="+237 6 70 00 00 00"
            inputMode="tel"
            className={`pl-10 h-11 ${errors.phone ? 'border-destructive focus-visible:ring-destructive' : ''}`}
            {...register('phone')}
          />
        </div>
        {errors.phone && (
          <p className="text-xs text-destructive">{errors.phone.message}</p>
        )}
        <p className="text-xs text-muted-foreground">
          Le numéro doit être actif et disposer de fonds suffisants
        </p>
      </div>

      <Card className="p-4 bg-info/10 border-info/20">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-info flex-shrink-0 mt-0.5" />
          <div className="space-y-2">
            <p className="text-sm font-semibold text-foreground">
              Comment ça marche ?
            </p>
            <ol className="text-xs text-muted-foreground space-y-1.5 list-decimal list-inside">
              <li>Vous recevrez une notification USSD sur votre téléphone</li>
              <li>Composez votre code PIN pour valider le paiement</li>
              <li>Votre réservation sera confirmée instantanément</li>
            </ol>
          </div>
        </div>
      </Card>

      <button type="submit" className="hidden" aria-hidden="true" />
    </form>
  );
}
