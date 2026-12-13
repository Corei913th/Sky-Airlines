import {
  GraduationCap,
  LayoutDashboard,
  SquareUser,
  University,
  Users,
  CreditCard,
  FileText,
} from "lucide-react";
import { SidebarMenuGroup } from "@/types/sidebar-menu-item";
import { UserRoleEnum } from "@/types/enums/user-role";

export const MENU_GROUPS: SidebarMenuGroup[] = [
  {
    title: "Main",
    menus: [
      {
        title: "Tableau de board",
        url: "/",
        icon: LayoutDashboard,
      },
    ],
  },

  {
    title: "Suivis",
    roles: [UserRoleEnum.SUPER_ADMIN, UserRoleEnum.ADMIN],
    menus: [
      {
        title: "Auto-écoles",
        url: "/driving-schools",
        icon: University,
      },
      {
        title: "Formations",
        url: "/formations",
        icon: GraduationCap,
      },
      {
        title: "Candidats",
        url: "/candidats",
        icon: SquareUser,
      },
      {
        title: "Questions",
        url: "/question-bank",
        icon: FileText,
      },
    ],
  },

  {
    title: "Finances",
    roles: [UserRoleEnum.SUPER_ADMIN, UserRoleEnum.ADMIN],
    menus: [
      {
        title: "Transactions",
        url: "/transactions",
        icon: CreditCard,
      },
      {
        title: "Caisses",
        url: "/wallets",
        icon: GraduationCap,
      },
      {
        title: "Inventaires",
        url: "/inventaires",
        icon: SquareUser,
      },
    ],
  },

  {
    title: "Configurations",
    menus: [
      {
        title: "Utilisateurs",
        url: "/users",
        icon: Users,
      },
      {
        title: "Paiements",
        icon: Users,
        subs: [
          {
            icon: Users,
            title: "Méthodes paiements",
            url: "/payments/methods",
          },
          {
            icon: Users,
            title: "Aggrégateurs",
            url: "/payments/aggregators",
          },
        ],
      },
    ],
  },
];
