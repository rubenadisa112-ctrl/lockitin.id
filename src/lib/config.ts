import type { Role } from "@/lib/types";

/**
 * Mode demo default: seluruh data disimpan di localStorage browser,
 * tidak ada panggilan Supabase saat mode ini aktif.
 */
export const DEMO_MODE = true;

export function roleHome(role: Role | null | undefined): string {
  if (role === "admin") return "/admin";
  if (role === "organizer") return "/organizer";
  return "/";
}

export function roleLabel(role: Role | null | undefined): string {
  if (role === "admin") return "Admin";
  if (role === "organizer") return "Organizer";
  return "Peserta";
}
