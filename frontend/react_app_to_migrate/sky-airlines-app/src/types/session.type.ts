import { User } from "@/features/users/schemas/userSchema";

export type Session = {
  user: User;
  access: {
    accessToken: string;
    refreshToken: string;
  };
};