"use client";
import { authClient } from "@/lib/auth-client";
import { NavBar as SharedNavBar } from "@repo/ui/components/navbar";
import {
  LayoutDashboard,
  User,
  Dumbbell,
  DollarSign,
  Mail,
} from "lucide-react";
import { useRouter } from "next/navigation";

export function NavBar() {
  const router = useRouter();
  const { data: session } = authClient.useSession();

  const user = session?.user;

  return (
    <SharedNavBar
      // logo="/icon.png"
      user={user}
      onSignOut={async () => {
        await authClient.signOut({
          fetchOptions: {
            onSuccess: () => router.push("/auth/sign-in"),
          },
        });
      }}
      links={[
        {
          href: "/dashboard",
          label: "Dashboard",
          icon: LayoutDashboard,
        },
        {
          href: "/about",
          label: "Chi sono",
          icon: User,
        },
        {
          href: "/services",
          label: "Servizi",
          icon: Dumbbell,
        },
        {
          href: "/pricing",
          label: "Prezzi",
          icon: DollarSign,
        },
        {
          href: "/contact",
          label: "Contatti",
          icon: Mail,
        },
      ]}
    />
  );
}
