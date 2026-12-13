import { refractHttpError } from "@/utils/errors";
import { baseHttpClient } from "@/lib/baseHttpClient";
import { Response } from "@/types/api.type";
import { User } from "@/features/users/schemas/userSchema";
import { UpdateProfileDTO, UpdatePasswordDTO, UploadAvatarDTO } from "../types/auth.type";

class ProfileService {
  constructor() {}


  getProfile = async (): Promise<Response<User>> => {
    try {
      const res = await baseHttpClient.get<Response<User>>("/auth/profile");
      return res.data;
    } catch (error) {
      throw refractHttpError(error);
    }
  };

 
  updateProfile = async (data: UpdateProfileDTO): Promise<Response<User>> => {
    try {
      const res = await baseHttpClient.put<Response<User>>("/auth/profile", data);
      return res.data;
    } catch (error) {
      throw refractHttpError(error);
    }
  };

  
  updatePassword = async (data: UpdatePasswordDTO): Promise<Response<{ message: string }>> => {
    try {
      const res = await baseHttpClient.put<Response<{ message: string }>>("/auth/profile/password", data);
      return res.data;
    } catch (error) {
      throw refractHttpError(error);
    }
  };

 
  uploadAvatar = async (data: UploadAvatarDTO): Promise<Response<{ avatarUrl: string }>> => {
    try {
      const formData = new FormData();
      formData.append("avatar", data.file);

      const res = await baseHttpClient.post<Response<{ avatarUrl: string }>>(
        "/auth/profile/avatar",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
      return res.data;
    } catch (error) {
      throw refractHttpError(error);
    }
  };


  deleteAvatar = async (): Promise<Response<{ message: string }>> => {
    try {
      const res = await baseHttpClient.delete<Response<{ message: string }>>("/auth/profile/avatar");
      return res.data;
    } catch (error) {
      throw refractHttpError(error);
    }
  };
}

export const profileService = new ProfileService();