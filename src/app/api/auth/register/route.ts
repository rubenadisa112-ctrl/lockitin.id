import { NextResponse } from "next/server";
import { jsonNoStore, readJsonBody, apiErrorResponse } from "@/lib/api";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { registerSchema } from "@/lib/schemas";

export async function POST(request: Request) {
  try {
    const parsed = registerSchema.safeParse(await readJsonBody(request));
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Data pendaftaran tidak valid. Periksa nama, email, kata sandi (min. 8), dan minat." },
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

    const { name, email, password, interests } = parsed.data;
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name, interests } },
    });

    if (error || !data.user) {
      const message = error?.message.toLowerCase().includes("already")
        ? "Email sudah terdaftar. Silakan masuk."
        : "Pendaftaran gagal. Coba lagi atau gunakan email lain.";
      return NextResponse.json({ error: message }, { status: 400 });
    }

    if (!data.session) {
      return jsonNoStore({
        ok: true,
        pendingConfirmation: true,
        message: "Cek email kamu untuk mengonfirmasi akun, lalu masuk.",
      });
    }

    const { error: profileError } = await supabase
      .from("profiles")
      .update({ name, interests })
      .eq("id", data.user.id);
    if (profileError) {
      return NextResponse.json(
        { error: "Akun dibuat, tetapi preferensi gagal disimpan. Silakan masuk lalu ubah profil." },
        { status: 500 },
      );
    }

    return jsonNoStore({ ok: true, pendingConfirmation: false }, 201);
  } catch (error) {
    return apiErrorResponse(error);
  }
}
