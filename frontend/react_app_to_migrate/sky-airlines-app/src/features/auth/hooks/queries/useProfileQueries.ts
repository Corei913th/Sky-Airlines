import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { profileService } from "@/features/auth/services/profileService";
import { PROFILE } from "@/constants/queries.constants";
import { UpdateProfileDTO, UpdatePasswordDTO, UploadAvatarDTO } from "../../types/auth.type";


export const useGetProfile = (enabled = true) => {
  return useQuery({
    queryKey: PROFILE.getProfile,
    queryFn: () => profileService.getProfile(),
    enabled,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};


export const useUpdateProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: PROFILE.updateProfile,
    mutationFn: (data: UpdateProfileDTO) => profileService.updateProfile(data),
    onSuccess: (response) => {
      
      if (response.data) {
        queryClient.setQueryData(PROFILE.getProfile, response);
        
        queryClient.invalidateQueries({ queryKey: ["AUTH"] });
      }
    },
  });
};


export const useUpdatePassword = () => {
  return useMutation({
    mutationKey: PROFILE.updatePassword,
    mutationFn: (data: UpdatePasswordDTO) => profileService.updatePassword(data),
  });
};


export const useUploadAvatar = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: PROFILE.uploadAvatar,
    mutationFn: (data: UploadAvatarDTO) => profileService.uploadAvatar(data),
    onSuccess: (response) => {
      
      if (response.data) {
        queryClient.invalidateQueries({ queryKey: PROFILE.getProfile });
        queryClient.invalidateQueries({ queryKey: ["AUTH"] });
      }
    },
  });
};


export const useDeleteAvatar = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["PROFILE", "DELETE_AVATAR"],
    mutationFn: () => profileService.deleteAvatar(),
    onSuccess: () => {
     
      queryClient.invalidateQueries({ queryKey: PROFILE.getProfile });
      queryClient.invalidateQueries({ queryKey: ["AUTH"] });
    },
  });
};