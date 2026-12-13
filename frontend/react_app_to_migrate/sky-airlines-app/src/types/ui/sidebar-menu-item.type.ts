import { UserRole } from "@/features/users/types/enum/user.enum";
import { LucideIcon } from "lucide-react";

export type SidebarMenuItem = {
  title: string;
  url?: string;
  icon?: LucideIcon;
  roles?: UserRole[];
  subs?: SidebarMenuItem[];
};

export type SidebarMenuGroup = {
  title: string;
  roles?: UserRole[];
  menus?: SidebarMenuItem[];
};
