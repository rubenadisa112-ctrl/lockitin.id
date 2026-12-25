import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { DEMO_MODE } from "@/lib/config";
import { getSupabaseEnv } from "@/lib/supabase/env";
import type { Role } from "@/lib/types";

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};

type RouteRule = {
  prefix: string;
  roles?: Role[];
};

const routeRules: RouteRule[] = [
  { prefix: "/admin", roles: ["admin"] },
  { prefix: "/organizer/daftar" },
  { prefix: "/organizer", roles: ["organizer", "admin"] },
  { prefix: "/check-in", roles: ["organizer", "admin"] },
  { prefix: "/checkout" },
  { prefix: "/tiket" },
  { prefix: "/profil" },
];

function matchRule(pathname: string) {
  return routeRules.find(
    (rule) => pathname === rule.prefix || pathname.startsWith(`${rule.prefix}/`),
  );
}

function copyAuthHeaders(target: NextResponse, source: NextResponse) {
  source.cookies.getAll().forEach((cookie) => target.cookies.set(cookie));
  source.headers.forEach((value, key) => {
    if (
      key === "cache-control" ||
      key === "expires" ||
      key === "pragma" ||
      key === "vary"
    ) {
      target.headers.set(key, value);
    }
  });
  return target;
}

export async function proxy(request: NextRequest) {
  if (DEMO_MODE) {
    // Mode demo: sesi & guard peran diurus client (localStorage).
    return NextResponse.next();
  }

  const { pathname, search } = request.nextUrl;
  const rule = matchRule(pathname);
  if (!rule) return NextResponse.next();

  const env = getSupabaseEnv();
  if (!env) {
    const loginUrl = new URL("/masuk", request.url);
    loginUrl.searchParams.set("next", `${pathname}${search}`);
    loginUrl.searchParams.set("alasan", "konfigurasi");
    return NextResponse.redirect(loginUrl);
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(env.url, env.anonKey, {
    cookieOptions,
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, { ...options, ...cookieOptions });
        });
        Object.entries(headers ?? {}).forEach(([key, value]) => {
          response.headers.set(key, value);
        });
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const loginUrl = new URL("/masuk", request.url);
    loginUrl.searchParams.set("next", `${pathname}${search}`);
    return copyAuthHeaders(NextResponse.redirect(loginUrl), response);
  }

  if (!rule.roles) return response;

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle<{ role: Role }>();

  if (!profile) {
    const loginUrl = new URL("/masuk", request.url);
    loginUrl.searchParams.set("next", `${pathname}${search}`);
    return copyAuthHeaders(NextResponse.redirect(loginUrl), response);
  }

  if (!rule.roles.includes(profile.role)) {
    const forbiddenUrl = new URL("/forbidden", request.url);
    const rewritten = NextResponse.rewrite(forbiddenUrl, { status: 403 });
    return copyAuthHeaders(rewritten, response);
  }

  return response;
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/organizer/:path*",
    "/check-in/:path*",
    "/checkout/:path*",
    "/tiket/:path*",
    "/profil/:path*",
  ],
};
