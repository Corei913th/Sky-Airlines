import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Passenger, Gender } from "@/features/bookings/types/booking.type";
import { SaveIcon } from "lucide-react";
import { cn } from "@/utils/common";
import { useBooking } from "../hooks/useBooking";

interface PassengerFormDialogProps {
  passenger: Passenger;
  countries: string[];
  onSave: (data: Partial<Passenger>) => void;
  isAdult?: boolean;
  isChild?: boolean;
  isInfant?: boolean;
}

export const PassengerFormDialog = ({
  passenger,
  countries,
  onSave,
  isAdult = false,
  isChild = false,
  isInfant = false,
}: PassengerFormDialogProps) => {
  const { passengers } = useBooking();

  const [formData, setFormData] = useState<Partial<Passenger>>({
    id: passenger.id,
    sameAsUser: passenger.sameAsUser,
    firstName: passenger.firstName || "",
    lastName: passenger.lastName || "",
    dateOfBirth: passenger.dateOfBirth || "",
    gender: passenger.gender,
    nationality: passenger.nationality || "",
    passportNumber: passenger.passportNumber || "",
    passportExpiration: passenger.passportExpiration || "",
    baggage: passenger.baggage,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    // Validation des champs obligatoires
    if (!formData.firstName?.trim()) {
      newErrors.firstName = "Le prénom est obligatoire";
    }
    if (!formData.lastName?.trim()) {
      newErrors.lastName = "Le nom est obligatoire";
    }
    if (!formData.dateOfBirth) {
      newErrors.dateOfBirth = "La date de naissance est obligatoire";
    } else {
      const birthDate = new Date(formData.dateOfBirth);
      const today = new Date();
      const ageInYears = (today.getTime() - birthDate.getTime()) / (1000 * 60 * 60 * 24 * 365.25);

      if (ageInYears < 0) {
        newErrors.dateOfBirth = "Date de naissance invalide";
      }
    }

    if (!formData.gender) {
      newErrors.gender = "Le genre est obligatoire";
    }

    if (!formData.nationality) {
      newErrors.nationality = "La nationalité est obligatoire";
    }

    if (!formData.passportNumber?.trim()) {
      newErrors.passportNumber = "Le numéro de passeport est obligatoire";
    } else {
      // Vérifier que le numéro de passeport n'est pas déjà utilisé par un autre passager
      const duplicate = passengers.find(p =>
        p.id !== passenger.id &&
        p.passportNumber?.toLowerCase() === formData.passportNumber?.toLowerCase()
      );
      if (duplicate) {
        newErrors.passportNumber = "Ce numéro de passeport est déjà utilisé par un autre passager";
      }
    }

    if (!formData.passportExpiration) {
      newErrors.passportExpiration = "La date d'expiration est obligatoire";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (validateForm()) {
      onSave(formData);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="firstName">
            Prénom <span className="text-destructive">*</span>
          </Label>
          <Input
            id="firstName"
            value={formData.firstName || ""}
            onChange={(e) => {
              setFormData({ ...formData, firstName: e.target.value });
              if (errors.firstName) {
                setErrors({ ...errors, firstName: "" });
              }
            }}
            placeholder="Jean"
            className={cn("h-11", errors.firstName && "border-destructive")}
          />
          {errors.firstName && (
            <p className="text-xs text-destructive">{errors.firstName}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="lastName">
            Nom <span className="text-destructive">*</span>
          </Label>
          <Input
            id="lastName"
            value={formData.lastName || ""}
            onChange={(e) => {
              setFormData({ ...formData, lastName: e.target.value });
              if (errors.lastName) {
                setErrors({ ...errors, lastName: "" });
              }
            }}
            placeholder="Dupont"
            className={cn("h-11", errors.lastName && "border-destructive")}
          />
          {errors.lastName && (
            <p className="text-xs text-destructive">{errors.lastName}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="dob">
            Date de naissance <span className="text-destructive">*</span>
          </Label>
          <Input
            id="dob"
            type="date"
            value={formData.dateOfBirth || ""}
            max={new Date().toISOString().split('T')[0]} // Bloque les dates futures
            onChange={(e) => {
              const selectedDate = new Date(e.target.value);
              const today = new Date();

              // Empêche la sélection de dates futures
              if (selectedDate > today) {
                return; // Ne met pas à jour la valeur
              }

              // Validation de l'âge selon le type de passager
              const ageInYears = (today.getTime() - selectedDate.getTime()) / (1000 * 60 * 60 * 24 * 365.25);

              if (isAdult && ageInYears < 18) {
                return; // Bloque les adultes de moins de 18 ans
              }

              if (isChild && (ageInYears < 2 || ageInYears >= 18)) {
                return; // Bloque les enfants qui ne sont ni bébés ni adultes
              }

              if (isInfant && ageInYears >= 2) {
                return; // Bloque les bébés de plus de 2 ans
              }

              setFormData({ ...formData, dateOfBirth: e.target.value });
              if (errors.dateOfBirth) {
                setErrors({ ...errors, dateOfBirth: "" });
              }
            }}
            className={cn("h-11", errors.dateOfBirth && "border-destructive")}
          />
          {errors.dateOfBirth && (
            <p className="text-xs text-destructive">{errors.dateOfBirth}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="gender">
            Genre <span className="text-destructive">*</span>
          </Label>
          <Select
            value={formData.gender || ""}
            onValueChange={(value: Gender) => {
              setFormData({ ...formData, gender: value });
              if (errors.gender) {
                setErrors({ ...errors, gender: "" });
              }
            }}
          >
            <SelectTrigger className={cn("h-11 w-full", errors.gender && "border-destructive")}>
              <SelectValue placeholder="Sélectionner" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={Gender.M}>Masculin</SelectItem>
              <SelectItem value={Gender.F}>Féminin</SelectItem>
            </SelectContent>
          </Select>
          {errors.gender && (
            <p className="text-xs text-destructive">{errors.gender}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="passportExp">
            Expiration <span className="text-destructive">*</span>
          </Label>
          <Input
            id="passportExp"
            type="date"
            value={formData.passportExpiration || ""}
            min={new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0]} // Au moins demain
            onChange={(e) => {
              const selectedDate = new Date(e.target.value);
              const today = new Date();

              // Empêche la sélection de dates passées
              if (selectedDate <= today) {
                return; // Ne met pas à jour la valeur
              }

              setFormData({ ...formData, passportExpiration: e.target.value });
              if (errors.passportExpiration) {
                setErrors({ ...errors, passportExpiration: "" });
              }
            }}
            className={cn("h-11", errors.passportExpiration && "border-destructive")}
          />
          {errors.passportExpiration && (
            <p className="text-xs text-destructive">{errors.passportExpiration}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="nationality">
            Nationalité <span className="text-destructive">*</span>
          </Label>
          <Select
            value={formData.nationality || ""}
            onValueChange={(value) => {
              setFormData({ ...formData, nationality: value });
              if (errors.nationality) {
                setErrors({ ...errors, nationality: "" });
              }
            }}
          >
            <SelectTrigger className={cn("h-11 w-full", errors.nationality && "border-destructive")}>
              <SelectValue placeholder="Sélectionner un pays" />
            </SelectTrigger>
            <SelectContent>
              {countries.map((country) => (
                <SelectItem key={country} value={country}>
                  {country}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.nationality && (
            <p className="text-xs text-destructive">{errors.nationality}</p>
          )}
        </div>

        <div className="space-y-2 col-span-2">
          <Label htmlFor="passport">
            N° Passeport <span className="text-destructive">*</span>
          </Label>
          <Input
            id="passport"
            value={formData.passportNumber || ""}
            onChange={(e) => {
              const value = e.target.value;
              setFormData({ ...formData, passportNumber: value });

              // Validation en temps réel pour le numéro de passeport dupliqué
              let passportError = "";
              if (value.trim()) {
                const duplicate = passengers.find(p =>
                  p.id !== passenger.id &&
                  p.passportNumber?.toLowerCase() === value.toLowerCase()
                );
                if (duplicate) {
                  passportError = "Ce numéro de passeport est déjà utilisé par un autre passager";
                }
              }

              setErrors({ ...errors, passportNumber: passportError });
            }}
            placeholder="AB1234567"
            className={cn("h-11 w-full", errors.passportNumber && "border-destructive")}
          />
          {errors.passportNumber && (
            <p className="text-xs text-destructive">{errors.passportNumber}</p>
          )}
        </div>
      </div>

      <Button onClick={handleSave} className="w-full h-11">
        <SaveIcon className="" />
        Enregistrer les modifications
      </Button>
    </div>
  );
};
