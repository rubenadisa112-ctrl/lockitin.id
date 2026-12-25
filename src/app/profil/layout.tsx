import type { ReactNode } from "react";
import { requireRole } from "@/lib/auth";
import { DEMO_MODE } from "@/lib/config";

export default async function ProfilLayout({ children }: { children: ReactNode }) {
  if (!DEMO_MODE) await requireRole(["user", "organizer", "admin"]);
  return children;
}
