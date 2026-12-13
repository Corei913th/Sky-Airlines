import { FC, ReactNode, useEffect, useMemo, useState } from "react";
import { AuthContext } from "@/features/auth/contexts/authContext";
import { authService } from "@/features/auth/services/authService";
import { extractUserFromAccessToken } from "@/utils/jwt";
import { installAuthInterceptor } from "@/features/auth/interceptors";
import { useGetProfile, useRefreshToken } from "@/features/auth/hooks/queries/useAuthQueries";
import { User } from "@/features/users/schemas/userSchema";

interface Props {
  children: ReactNode;
}

const AuthProvider: FC<Props> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);

  const { mutateAsync: refreshToken } = useRefreshToken();

  const { data: profile, isLoading } = useGetProfile(
    Boolean(authService.getAccessToken())
  );

  // Installer l'interceptor UNE SEULE FOIS
  useEffect(() => {
    installAuthInterceptor(() => refreshToken());
  }, [refreshToken]);

  // Charger user depuis l'accessToken au montage
  useEffect(() => {
    const token = authService.getAccessToken();
    if (!token) return;

    const decoded = extractUserFromAccessToken(token);
    if (decoded) setUser(decoded as User);

    // rafraîchissement proactif toutes les X minutes
    authService.scheduleProactiveRefresh(() => refreshToken());
  }, [refreshToken]);

  // Charger le profil API
  useEffect(() => {
    if (profile?.data) {
      setUser(profile.data);
    }
  }, [profile]);

  const logout = () => {
    authService.clearTokens();
    authService.cancelTimer();
    setUser(null);
  };

  const updateUser = (user: User | null) => {
    setUser(user);
  };

  const value = useMemo(
    () => ({
      user,
      isConnected: Boolean(user),
      isLoadingProfile: isLoading,
      logout,
      updateUser,
    }),
    [user, isLoading]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
