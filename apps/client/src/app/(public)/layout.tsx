import { Metadata } from "next";
import React from "react";

import { NavBar } from "@/components/navbar";

export const metadata: Metadata = { title: "Nestora" };

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div>
      <NavBar />

      <main className="flex-1">{children}</main>
      {/* <AppFooter /> */}
    </div>
  );
}
