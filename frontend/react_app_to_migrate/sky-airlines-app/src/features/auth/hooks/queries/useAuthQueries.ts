import { useMutation, useQuery } from "@tanstack/react-query";
import { authService } from "@/features/auth/services/authService";
import { AUTH } from "@/constants/queries.constants";
import { LoginDTO, RegisterDTO } from "../../schemas/authSchema";


export const useLogin = () => {
  return useMutation({
    mutationKey: AUTH.login,
    mutationFn: (dto : LoginDTO) => authService.login(dto),
  });
};


export const useRegister = () => {
  return useMutation({
    mutationKey: AUTH.register,
    mutationFn: (dto: RegisterDTO) => authService.register(dto),
  });
};


export const useRefreshToken = () => {
  return useMutation({
    mutationKey: AUTH.refreshToken,
    mutationFn: () => authService.refreshToken(),
  });
};


export const useGetProfile = (retrieveProfile = false) =>
  useQuery({
    queryKey: [...AUTH.getProfile, retrieveProfile],
    queryFn: () => authService.getProfile(),
    enabled: retrieveProfile,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
    retry: false,
    retryOnMount: false,
  });
