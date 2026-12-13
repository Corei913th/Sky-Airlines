import { UserRole } from "@/features/users/types/enum/user.enum";
import NotFound from "@/components/layouts/not-found";
//import Dashboard from "@/pages/user/user-list";
import { useAuthContext } from "@/features/auth/contexts/authContext";

export default function UserGateway() {
  const { user } = useAuthContext();

  if (user?.role === UserRole.CLIENT) return <NotFound />;

  return <></>;
}
