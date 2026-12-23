"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export function TrackProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isHome = pathname === "/";

  return (
    <div
      data-track={isHome ? "night" : "light"}
      className="flex min-h-full flex-1 flex-col"
    >
      {children}
    </div>
  );
}
