import { useState } from 'react';
import { useGetProfile, useUpdateProfile, useUpdatePassword, useUploadAvatar } from './queries/useProfileQueries';
import { useAuthContext } from '../contexts/authContext';
import { UpdateProfileSchema, UpdatePasswordSchema } from '../schemas/profileSchema';
import { toast } from 'sonner';
import { handleMutationError } from '@/utils/errors';

export const useProfile = () => {
  const [isEditingPersonalInfo, setIsEditingPersonalInfo] = useState(false);
  const { user, updateUser } = useAuthContext();

  
  const { data: profileData, isLoading: isLoadingProfile, error: profileError } = useGetProfile();
  const updateProfileMutation = useUpdateProfile();
  const updatePasswordMutation = useUpdatePassword();
  const uploadAvatarMutation = useUploadAvatar();

  
  const currentUser = profileData?.data || user;

  
  const handleUpdateProfile = async (data: UpdateProfileSchema) => {
    try {
      await updateProfileMutation.mutateAsync(data);
      toast.success('Profil mis à jour avec succès');

      
      if (profileData?.data) {
        updateUser({ ...profileData.data, ...data });
      }

      setIsEditingPersonalInfo(false);
    } catch (error) {
      handleMutationError(error, 'Erreur lors de la mise à jour du profil');
    }
  };

  
  const handleUpdatePassword = async (data: UpdatePasswordSchema) => {
    try {
      await updatePasswordMutation.mutateAsync(data);
      toast.success('Mot de passe changé avec succès');
    } catch (error) {
      handleMutationError(error, 'Erreur lors du changement de mot de passe');
    }
  };

  
  const handleAvatarUpload = async (file: File) => {
    try {
      await uploadAvatarMutation.mutateAsync({ file });
      toast.success('Photo de profil mise à jour');
    } catch (error) {
      handleMutationError(error, 'Erreur lors de l\'upload de la photo');
    }
  };


  const togglePersonalInfoEdit = () => {
    setIsEditingPersonalInfo(!isEditingPersonalInfo);
  };

  return {
    // État
    currentUser,
    isLoadingProfile,
    profileError,
    isEditingPersonalInfo,

    // Mutations loading states
    isUpdatingProfile: updateProfileMutation.isPending,
    isUpdatingPassword: updatePasswordMutation.isPending,
    isUploadingAvatar: uploadAvatarMutation.isPending,

    // Handlers
    handleUpdateProfile,
    handleUpdatePassword,
    handleAvatarUpload,
    togglePersonalInfoEdit,

    // Utilitaires
    hasProfileData: !!profileData?.data,
  };
};