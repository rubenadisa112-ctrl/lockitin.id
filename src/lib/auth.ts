import "server-only";

import { cache } from "react";
import { forbidden, redirect } from "next/navigation";
import type { AuthUser, Interest, Role } from "@/lib/types";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type Session = {
  user: AuthUser;
};

export class ApiAuthError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

type ProfileRow = {
  id: string;
  name: string;
  email: string;
  role: Role;
  interests: string[] | null;
};

type OrganizerOwnerRow = {
  id: string;
};

function toInterests(value: string[] | null | undefined): Interest[] {
  return (value ?? []) as Interest[];
}

export const getSession = cache(async (): Promise<Session | null> => {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (userError || !user) return null;

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id,name,email,role,interests")
    .eq("id", user.id)
    .maybeSingle<ProfileRow>();
  if (profileError || !profile) return null;

  let organizerId: string | null = null;
  if (profile.role === "organizer") {
    const { data: organizer } = await supabase
      .from("organizers")
      .select("id")
      .eq("owner_user_id", user.id)
      .maybeSingle<OrganizerOwnerRow>();
    organizerId = organizer?.id ?? null;
  }

  return {
    user: {
      id: profile.id,
      name: profile.name,
      email: profile.email,
      role: profile.role,
      interests: toInterests(profile.interests),
      organizerId,
    },
  };
});

export async function requireRole(allowed: Role[]): Promise<AuthUser> {
  const session = await getSession();
  if (!session) redirect("/masuk");
  if (!allowed.includes(session.user.role)) forbidden();
  return session.user;
}

export async function requireRoleApi(allowed: Role[]): Promise<AuthUser> {
  const session = await getSession();
  if (!session) throw new ApiAuthError(401, "Silakan masuk terlebih dahulu.");
  if (!allowed.includes(session.user.role)) {
    throw new ApiAuthError(403, "Kamu tidak punya akses ke aksi ini.");
  }
  return session.user;
}

export function requireOwnership(
  user: AuthUser,
  resource: { organizerId?: string | null; userId?: string | null },
) {
  if (user.role === "admin") return;
  if (resource.userId && resource.userId === user.id) return;
  if (
    resource.organizerId &&
    user.role === "organizer" &&
    user.organizerId === resource.organizerId
  ) {
    return;
  }
  throw new ApiAuthError(403, "Kamu tidak punya akses ke data ini.");
}

export function sanitizeNextPath(value: string | null | undefined) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return null;
  return value;
}
