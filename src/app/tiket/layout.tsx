import type { ReactNode } from "react";
import { requireRole } from "@/lib/auth";

export default async function TiketLayout({ children }: { children: ReactNode }) {
  await requireRole(["user", "organizer", "admin"]);
  return children;
}
