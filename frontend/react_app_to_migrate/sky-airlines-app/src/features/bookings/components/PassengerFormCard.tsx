import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { User, Trash2 } from "lucide-react";
import { Passenger, Gender } from "@/features/bookings/types/booking.type";

export type PassengerFormCardProps = {
  passenger: Passenger;
  index: number;
  removePassenger: (id: number) => void;
  toggleSameAsUser: (id: number) => void;
  onFieldChange: (id: number, key: keyof Passenger, value: any) => void;
  countries: string[];
};

export function PassengerFormCard({ passenger, index, removePassenger, toggleSameAsUser, onFieldChange, countries }: PassengerFormCardProps) {
  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
            <User className="w-5 h-5 text-primary" />
          </div>
          <h3 className="text-lg font-semibold">Passager {index + 1}</h3>
        </div>
        {index > 0 && (
          <Button variant="ghost" size="sm" onClick={() => removePassenger(passenger.id)}>
            <Trash2 className="w-4 h-4 text-destructive" />
          </Button>
        )}
      </div>

      {index === 0 && (
        <div className="flex items-center space-x-2 p-3 bg-muted/50 rounded-lg mb-4">
          <Checkbox id={`same-${passenger.id}`} checked={passenger.sameAsUser} onCheckedChange={() => toggleSameAsUser(passenger.id)} />
          <Label htmlFor={`same-${passenger.id}`}>Utiliser mes infos de profil</Label>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor={`firstname-${passenger.id}`}>Prénom <span className="text-destructive">*</span></Label>
          <Input id={`firstname-${passenger.id}`} value={passenger.firstName ?? ''} onChange={(e) => onFieldChange(passenger.id, 'firstName', e.target.value)} disabled={passenger.sameAsUser} className="h-11" />
        </div>

        <div className="space-y-2">
          <Label htmlFor={`lastname-${passenger.id}`}>Nom <span className="text-destructive">*</span></Label>
          <Input id={`lastname-${passenger.id}`} value={passenger.lastName ?? ''} onChange={(e) => onFieldChange(passenger.id, 'lastName', e.target.value)} disabled={passenger.sameAsUser} className="h-11" />
        </div>

        <div className="space-y-2">
          <Label htmlFor={`dob-${passenger.id}`}>Date de naissance <span className="text-destructive">*</span></Label>
          <Input id={`dob-${passenger.id}`} type="date" value={passenger.dateOfBirth ?? ''} onChange={(e) => onFieldChange(passenger.id, 'dateOfBirth', e.target.value)} disabled={passenger.sameAsUser} className="h-11" />
        </div>

        <div className="space-y-2">
          <Label htmlFor={`gender-${passenger.id}`}>Genre <span className="text-destructive">*</span></Label>
          <Select disabled={passenger.sameAsUser} onValueChange={(v) => onFieldChange(passenger.id, 'gender', v as Gender)}>
            <SelectTrigger className="h-11 w-full">
              <SelectValue placeholder="Sélectionner" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={Gender.M}>Masculin</SelectItem>
              <SelectItem value={Gender.F}>Féminin</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor={`nationality-${passenger.id}`}>Nationalité <span className="text-destructive">*</span></Label>
          <Select disabled={passenger.sameAsUser} onValueChange={(v) => onFieldChange(passenger.id, 'nationality', v)}>
            <SelectTrigger className="h-11 w-full">
              <SelectValue placeholder="Sélectionner un pays" />
            </SelectTrigger>
            <SelectContent>
              {countries.map((country) => (
                <SelectItem key={country} value={country}>{country}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor={`passport-${passenger.id}`}>Numéro de passeport <span className="text-destructive">*</span></Label>
          <Input id={`passport-${passenger.id}`} value={passenger.passportNumber ?? ''} onChange={(e) => onFieldChange(passenger.id, 'passportNumber', e.target.value)} disabled={passenger.sameAsUser} className="h-11" />
        </div>

        <div className="space-y-2 md:col-span-2">
          <Label htmlFor={`passport-exp-${passenger.id}`}>Date d'expiration du passeport <span className="text-destructive">*</span></Label>
          <Input id={`passport-exp-${passenger.id}`} type="date" value={passenger.passportExpiration ?? ''} onChange={(e) => onFieldChange(passenger.id, 'passportExpiration', e.target.value)} disabled={passenger.sameAsUser} className="h-11" />
          <p className="text-xs text-muted-foreground">Votre passeport doit être valide au moins 6 mois après votre date de retour.</p>
        </div>
      </div>
    </Card>
  );
}
