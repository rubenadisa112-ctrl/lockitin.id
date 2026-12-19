import { NextResponse } from "next/server";
import { apiErrorResponse, jsonNoStore, readJsonBody } from "@/lib/api";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { loginSchema } from "@/lib/schemas";

export async function POST(request: Request) {
  try {
    const parsed = loginSchema.safeParse(await readJsonBody(request));
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Email atau kata sandi tidak valid." },
        { status: 400 },
      );
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json(
        { error: "Konfigurasi Supabase belum tersedia." },
        { status: 503 },
      );
    }

    const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
    if (error || !data.session) {
      return NextResponse.json(
        { error: "Email atau kata sandi salah, atau email belum dikonfirmasi." },
        { status: 401 },
      );
    }

    return jsonNoStore({ ok: true });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
