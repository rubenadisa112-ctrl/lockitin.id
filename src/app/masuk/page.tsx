import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { DEMO_MODE } from "@/lib/config";
import { getSession, sanitizeNextPath } from "@/lib/auth";

type MasukProps = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function roleHome(role: string) {
  if (role === "admin") return "/admin";
  if (role === "organizer") return "/organizer";
  return "/";
}

export default async function MasukPage({ searchParams }: MasukProps) {
  const params = await searchParams;
  const next = sanitizeNextPath(firstParam(params.next));
  if (!DEMO_MODE) {
    const session = await getSession();
    if (session) redirect(next ?? roleHome(session.user.role));
  }

  return <AuthForm next={next} reason={firstParam(params.alasan)} />;
}
