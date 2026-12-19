import type { ReactNode } from "react";
import { requireRole } from "@/lib/auth";

export default async function CheckInLayout({ children }: { children: ReactNode }) {
  await requireRole(["organizer", "admin"]);
  return children;
}
