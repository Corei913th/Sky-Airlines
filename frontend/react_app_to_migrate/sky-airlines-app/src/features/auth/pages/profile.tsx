import { Camera, Shield, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { generateAbbreviation } from '@/utils/common';
import { useProfile } from '../hooks/useProfile';
import Loader from '@/components/loader';
import PersonalInfoForm from '../components/PersonalInfoForm';
import TravelPreferencesForm from '../components/TravelPreferencesForm';
import PasswordChangeForm from '../components/PasswordChangeForm';
import AccountStats from '../components/AccountStats';
import AccountStatus from '../components/AccountStatus';

export default function ProfilePage() {
  const {
    currentUser,
    isLoadingProfile,
    profileError,
    isEditingPersonalInfo,
    isUpdatingProfile,
    isUpdatingPassword,
    isUploadingAvatar,
    handleUpdateProfile,
    handleUpdatePassword,
    handleAvatarUpload,
    togglePersonalInfoEdit,
  } = useProfile();



  // Afficher un loader pendant le chargement du profil
  if (isLoadingProfile) {
    return <Loader />;
  }

  // Afficher une erreur si le chargement échoue
  if (profileError) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 text-center">
          <AlertCircle className="w-12 h-12 text-destructive" />
          <h2 className="text-xl font-semibold">Erreur de chargement</h2>
          <p className="text-muted-foreground">
            Impossible de charger les données du profil. Veuillez réessayer.
          </p>
          <Button onClick={() => window.location.reload()}>
            Recharger la page
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">

      <div className="w-full bg-linear-to-r from-primary to-primary/80 text-primary-foreground py-12 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6">
            <div className="relative">
              <Avatar className="w-24 h-24 border-4 border-primary-foreground/20">
                <AvatarFallback className="text-2xl font-bold bg-primary-foreground/20">
                  {generateAbbreviation(currentUser?.firstName?.concat(currentUser?.lastName || ''))}
                </AvatarFallback>
              </Avatar>
              <label className="absolute bottom-0 right-0 w-8 h-8 bg-primary-foreground text-primary rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform cursor-pointer">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleAvatarUpload(file);
                  }}
                  className="hidden"
                  disabled={isUploadingAvatar}
                />
                {isUploadingAvatar ? (
                  <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Camera className="w-4 h-4" />
                )}
              </label>
            </div>
            <div>
              <h1 className="text-3xl font-bold mb-1">
                {currentUser?.firstName} {currentUser?.lastName}
              </h1>
              <p className="text-primary-foreground/80">{currentUser?.email}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Security Notice */}
            <Card className="p-5 bg-info/10 border-info/20">
              <div className="flex items-start gap-3">
                <Shield className="w-5 h-5 text-info shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-foreground mb-1">
                    Vos données sont protégées
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Toutes vos informations personnelles sont chiffrées et stockées en toute sécurité.
                    Nous ne partageons jamais vos données avec des tiers.
                  </p>
                </div>
              </div>
            </Card>

            {/* Formulaires modulaires */}
            <PersonalInfoForm
              user={currentUser || {}}
              onSubmit={handleUpdateProfile}
              isLoading={isUpdatingProfile}
              isEditing={isEditingPersonalInfo}
              onToggleEdit={togglePersonalInfoEdit}
            />

            <TravelPreferencesForm
              user={currentUser || {}}
              onSubmit={handleUpdateProfile}
              isLoading={isUpdatingProfile}
            />

            <PasswordChangeForm
              onSubmit={handleUpdatePassword}
              isLoading={isUpdatingPassword}
            />
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            <AccountStats user={currentUser || {}} />
            <AccountStatus user={currentUser || {}} />

            {/* Support */}
            <Card className="p-6 bg-muted/30">
              <h3 className="text-lg font-bold text-foreground mb-2">
                Besoin d'aide ?
              </h3>
              <p className="text-sm text-muted-foreground mb-4">
                Notre équipe est disponible 24/7 pour vous assister.
              </p>
              <Button variant="outline" className="w-full">
                Contacter le support
              </Button>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
