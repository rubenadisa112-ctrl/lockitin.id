import { NextResponse } from "next/server";
import { apiErrorResponse, jsonNoStore, readJsonBody } from "@/lib/api";
import { requireRoleApi } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { profileSchema } from "@/lib/schemas";

export async function PATCH(request: Request) {
  try {
    const user = await requireRoleApi(["user", "organizer", "admin"]);
    const parsed = profileSchema.safeParse(await readJsonBody(request));
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Nama dan minimal satu minat yang valid wajib diisi." },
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

    const { data, error } = await supabase
      .from("profiles")
      .update({ name: parsed.data.name, interests: parsed.data.interests })
      .eq("id", user.id)
      .select("id,name,email,role,interests")
      .single();
    if (error || !data) {
      return NextResponse.json({ error: "Profil gagal diperbarui." }, { status: 400 });
    }

    return jsonNoStore({ ok: true, user: data });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
