import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CardPaymentDTO, CardPaymentSchema } from '@/features/bookings/schemas/paymentSchema';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useEffect } from 'react';
import { User, Calendar, Lock, Shield } from 'lucide-react';
import { Card } from '@/components/ui/card';

// Logos SVG des cartes bancaires
const CardLogos = {
  visa: () => (
    <svg className="w-12 h-8" viewBox="0 0 48 32" fill="none">
      <rect width="48" height="32" rx="4" fill="#1434CB"/>
      <path d="M20.5 11h-3.2l-2 10h3.2l2-10zm8.5 6.5c0-2-2.7-2.1-2.7-3 0-.3.3-.6.9-.7.3 0 1.1-.1 2 .4l.4-1.8c-.5-.2-1.2-.4-2-.4-2.1 0-3.6 1.1-3.6 2.7 0 1.2 1.1 1.8 1.9 2.2.8.4 1.1.7 1.1 1.1 0 .6-.7.9-1.4.9-.9 0-1.5-.2-2.3-.5l-.4 1.9c.5.2 1.5.4 2.5.4 2.2 0 3.6-1.1 3.6-2.8zm5.5 3.5h2.8l-2.4-10h-2.6c-.6 0-1.1.3-1.3.8l-4.6 9.2h2.2l.4-1.2h2.8l.3 1.2zm-2.4-2.8l1.2-3.2.7 3.2h-1.9zm-10.6-5.8l-2.8 7.6-.3-1.5c-.5-1.7-2.1-3.6-3.9-4.5l2.9 8.9h2.2l3.3-10.5h-1.4z" fill="white"/>
    </svg>
  ),
  mastercard: () => (
    <svg className="w-12 h-8" viewBox="0 0 48 32" fill="none">
      <rect width="48" height="32" rx="4" fill="#000"/>
      <circle cx="18" cy="16" r="7" fill="#EB001B"/>
      <circle cx="30" cy="16" r="7" fill="#F79E1B"/>
      <path d="M24 11.5c1.2 1.2 2 2.9 2 4.5s-.8 3.3-2 4.5c-1.2-1.2-2-2.9-2-4.5s.8-3.3 2-4.5z" fill="#FF5F00"/>
    </svg>
  ),
  amex: () => (
    <svg className="w-12 h-8" viewBox="0 0 48 32" fill="none">
      <rect width="48" height="32" rx="4" fill="#006FCF"/>
      <path d="M15 12h-3l-2 8h3l.5-2h2l.5 2h3.5l-2-8h-2.5zm-1.5 4.5l.5-2.5.5 2.5h-1zm8.5-2.5v-2h-5v8h5v-2h-2.5v-1h2.5v-2h-2.5v-1h2.5zm5 0l1.5 4 1.5-4h3v8h-2.5v-5l-1.5 5h-2l-1.5-5v5h-2.5v-8h3z" fill="white"/>
    </svg>
  )
};

export function CardPaymentForm({ 
  onValid, 
  registerSubmit,
  showPreview = true,
}: { 
  onValid: (data: CardPaymentDTO) => void; 
  registerSubmit?: (submit: () => void) => void,
  showPreview?: boolean,
}) {
  const { 
    register, 
    handleSubmit, 
    formState: { errors }, 
    watch 
  } = useForm<CardPaymentDTO>({
    resolver: zodResolver(CardPaymentSchema),
    mode: 'onChange'
  });

  useEffect(() => {
    if (registerSubmit) {
      registerSubmit(handleSubmit(onValid));
    }
  }, [handleSubmit, onValid, registerSubmit]);

  const cardNumber = watch('cardNumber');
  const holderName = watch('holderName');
  const expiry = watch('expiry');

  const getCardType = (number: string) => {
    if (!number) return null;
    const cleaned = number.replace(/\s/g, '');
    if (cleaned.startsWith('4')) return 'visa';
    if (/^5[1-5]/.test(cleaned) || /^2[2-7]/.test(cleaned)) return 'mastercard';
    if (/^3[47]/.test(cleaned)) return 'amex';
    return null;
  };

  const cardType = getCardType(cardNumber || '');

  return (
    <form className="space-y-3" onSubmit={handleSubmit(onValid)}>
      {showPreview && (
        <div className="relative">
          <div className="aspect-[1.586/1] w-full max-w-xs mx-auto">
            <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary to-primary/80 rounded-2xl shadow-2xl transform perspective-1000 rotate-y-0 transition-transform duration-500 hover:scale-105">
              <div className="absolute inset-0 opacity-10">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white rounded-full -translate-y-1/2 translate-x-1/2" />
                <div className="absolute bottom-0 left-0 w-40 h-40 bg-white rounded-full translate-y-1/2 -translate-x-1/2" />
              </div>

              <div className="relative h-full p-4 flex flex-col justify-between text-white">
                <div className="flex justify-between items-start">
                  <div className="w-10 h-8 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-md flex items-center justify-center">
                    <div className="w-7 h-5 border-2 border-white rounded" />
                  </div>
                  <div>
                    {cardType === 'visa' && <CardLogos.visa />}
                    {cardType === 'mastercard' && <CardLogos.mastercard />}
                    {cardType === 'amex' && <CardLogos.amex />}
                    {!cardType && (
                      <div className="flex gap-1">
                        <div className="w-8 h-6 bg-white/20 rounded" />
                        <div className="w-8 h-6 bg-white/20 rounded" />
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-2.5">
                  <div className="font-mono text-lg tracking-wider">
                    {cardNumber || '•••• •••• •••• ••••'}
                  </div>
                  
                  <div className="flex justify-between items-end">
                    <div className="space-y-1">
                      <div className="text-[10px] uppercase tracking-wide opacity-70">
                        Titulaire
                      </div>
                      <div className="font-semibold text-xs uppercase tracking-wide">
                        {holderName || 'VOTRE NOM'}
                      </div>
                    </div>
                    <div className="space-y-1 text-right">
                      <div className="text-[10px] uppercase tracking-wide opacity-70">
                        Expire
                      </div>
                      <div className="font-mono font-semibold text-xs">
                        {expiry || 'MM/AA'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/*<div className="flex items-center justify-center gap-2 py-2 border-y border-border">
        <span className="text-xs text-muted-foreground">Cartes acceptées:</span>
        <div className="flex gap-2">
          <CardLogos.visa />
          <CardLogos.mastercard />
          <CardLogos.amex />
        </div>
      </div> */}

      <div className="space-y-2">
        <Label htmlFor="holderName" className="text-sm font-semibold">
          Nom du titulaire
          <span className="text-destructive ml-1">*</span>
        </Label>
        <div className="relative">
          <User className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <Input
            id="holderName"
            placeholder="MBARGA JEAN"
            className={`pl-9 h-12 uppercase ${errors.holderName ? 'border-destructive focus-visible:ring-destructive' : ''}`}
            {...register('holderName')}
          />
        </div>
        {errors.holderName && (
          <p className="text-xs text-destructive">{errors.holderName.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="cardNumber" className="text-sm font-semibold">
          Numéro de carte
          <span className="text-destructive ml-1">*</span>
        </Label>
        <div className="relative">
          <div className="absolute left-3 top-1/2 -translate-y-1/2">
            {cardType === 'visa' && (
              <svg className="w-8 h-5" viewBox="0 0 48 32" fill="none">
                <rect width="48" height="32" rx="4" fill="#1434CB"/>
                <path d="M20.5 11h-3.2l-2 10h3.2l2-10z" fill="white"/>
              </svg>
            )}
            {cardType === 'mastercard' && (
              <svg className="w-8 h-5" viewBox="0 0 48 32" fill="none">
                <circle cx="18" cy="16" r="5" fill="#EB001B"/>
                <circle cx="30" cy="16" r="5" fill="#F79E1B"/>
              </svg>
            )}
            {cardType === 'amex' && (
              <svg className="w-8 h-5" viewBox="0 0 48 32" fill="none">
                <rect width="48" height="32" rx="4" fill="#006FCF"/>
              </svg>
            )}
            {!cardType && (
              <svg className="w-8 h-5" viewBox="0 0 48 32" fill="none">
                <rect width="48" height="32" rx="4" fill="currentColor" className="text-muted-foreground"/>
              </svg>
            )}
          </div>
          <Input
            id="cardNumber"
            placeholder="4111 1111 1111 1111"
            inputMode="numeric"
            maxLength={19}
            className={`pl-12 pr-24 h-12 font-mono text-sm ${errors.cardNumber ? 'border-destructive focus-visible:ring-destructive' : ''}`}
            {...register('cardNumber')}
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center pointer-events-none">
            <div className={`transform origin-center scale-75 ${cardType && cardType !== 'visa' ? 'opacity-40' : 'opacity-100'}`}>
              <CardLogos.visa />
            </div>
            <div className={`-ml-2 transform origin-center scale-75 ${cardType && cardType !== 'mastercard' ? 'opacity-40' : 'opacity-100'}`}>
              <CardLogos.mastercard />
            </div>
            <div className={`-ml-2 transform origin-center scale-75 ${cardType && cardType !== 'amex' ? 'opacity-40' : 'opacity-100'}`}>
              <CardLogos.amex />
            </div>
          </div>
        </div>
        {errors.cardNumber && (
          <p className="text-xs text-destructive">{errors.cardNumber.message}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="expiry" className="text-sm font-semibold">
            Date d'expiration
            <span className="text-destructive ml-1">*</span>
          </Label>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <Input
              id="expiry"
              placeholder="MM/AA"
              maxLength={5}
              className={`pl-9 h-12 font-mono text-sm ${errors.expiry ? 'border-destructive focus-visible:ring-destructive' : ''}`}
              {...register('expiry')}
            />
          </div>
          {errors.expiry && (
            <p className="text-xs text-destructive">{errors.expiry.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="cvc" className="text-sm font-semibold">
            Code CVC
            <span className="text-destructive ml-1">*</span>
          </Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <Input
              id="cvc"
              placeholder="123"
              inputMode="numeric"
              maxLength={4}
              className={`pl-9 h-12 font-mono text-sm ${errors.cvc ? 'border-destructive focus-visible:ring-destructive' : ''}`}
              {...register('cvc')}
            />
          </div>
          {errors.cvc && (
            <p className="text-xs text-destructive">{errors.cvc.message}</p>
          )}
          <p className="text-xs text-muted-foreground">
            3 chiffres au dos (4 pour Amex)
          </p>
        </div>
      </div>

      <Card className="p-3 bg-success/10 border-success/20">
        <div className="flex items-start gap-2.5">
          <Shield className="w-4 h-4 text-success flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-semibold text-foreground mb-1">
              Paiement 100% sécurisé
            </p>
            <p className="text-xs text-muted-foreground">
              Vos informations sont cryptées avec la norme SSL 256-bit et ne sont jamais stockées.
            </p>
          </div>
        </div>
      </Card>

      <button type="submit" className="hidden" aria-hidden="true" />
    </form>
  );
}
