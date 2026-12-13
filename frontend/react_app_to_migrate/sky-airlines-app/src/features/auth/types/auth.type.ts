



export type AuthResponse = {
  ok: boolean;
  data: {
    accessToken: string;
    refreshToken: string;
  };
};

export type UpdateProfileDTO = {
  firstName?: string;
  lastName?: string;
  phone?: string;
  dateOfBirth?: string;
  nationality?: string;
  preferredClass?: string;
  mealPreference?: string;
  loyaltyNumber?: string;
  specialRequests?: string;
};

export type UpdatePasswordDTO = {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
};

export type UploadAvatarDTO = {
  file: File;
};
