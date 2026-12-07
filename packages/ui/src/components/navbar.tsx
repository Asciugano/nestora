"use client";

import { LogIn, LogOut, LucideIcon } from "lucide-react";
import { Button } from "./ui/button";
import { User } from "@repo/types";

interface NavBarProps {
  logo?: string;
  brandName?: string;
  links: {
    href: string;
    label: string;
    icon: LucideIcon;
  }[];
  user?: Omit<Partial<User>, "role"> & {
    role?: User["role"] | null;
  };
  onSignOut: () => void | Promise<void>;
}

export function NavBar({
  logo,
  brandName = "Nestora",
  links,
  user,
  onSignOut,
}: NavBarProps) {
  return (
    <nav className="sticky top-4 z-50 mx-4 my-4 rounded-xl bg-card/50 backdrop-blur-md shadow-lg">
      <div className="flex items-center justify-between px-6 py-3">
        {/* SINISTRA: Logo */}
        <div>
          <a
            href="/"
            className="flex text-xl font-bold tracking-wide text-primary hover:text-hover-primary transition gap-3"
          >
            {logo ? (
              <>
                <img
                  src={logo}
                  alt={brandName}
                  height={32}
                  width={32}
                  className="rounded-full"
                />
                {brandName}
              </>
            ) : (
              <p className="font-semibold">
                {brandName.charAt(0).toUpperCase()}
              </p>
            )}
          </a>
        </div>

        {/* DESTRA: Links + Login/Logout */}
        <div className="flex items-center space-x-6">
          {/* LINKS */}
          {links.map(({ href, label, icon: Icon }) => (
            <a
              key={href}
              href={href}
              className="flex items-center gap-1 hover:text-primary transition"
            >
              <Icon size={18} />
              <span>{label}</span>
            </a>
          ))}

          {/* Login o Logout */}
          {!user ? (
            <Button variant="ghost" asChild>
              <a href="/auth/sign-in">
                <LogIn size={18} />
                <span>Sign-In</span>
              </a>
            </Button>
          ) : (
            <Button variant="destructive" onClick={onSignOut}>
              <LogOut size={18} />
              <span>Sign-Out</span>
            </Button>
          )}
        </div>
      </div>
    </nav>
  );
}
