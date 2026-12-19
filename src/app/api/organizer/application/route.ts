import { NextResponse } from "next/server";
import { apiErrorResponse, jsonNoStore, readJsonBody } from "@/lib/api";
import { requireRoleApi } from "@/lib/auth";
import { organizerApplicationSchema } from "@/lib/schemas";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const user = await requireRoleApi(["user"]);
    const parsed = organizerApplicationSchema.safeParse(await readJsonBody(request));
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Nama komunitas dan handle wajib diisi dengan benar." },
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
      .from("organizer_applications")
      .insert({
        user_id: user.id,
        community_name: parsed.data.communityName,
        handle: parsed.data.handle,
        instagram: parsed.data.instagram ?? "",
        status: "pending",
      })
      .select("id,status,created_at")
      .single();
    if (error) {
      const duplicate = error.code === "23505";
      return NextResponse.json(
        {
          error: duplicate
            ? "Kamu masih punya pengajuan yang sedang direview."
            : "Pengajuan gagal dikirim.",
        },
        { status: duplicate ? 409 : 400 },
      );
    }

    return jsonNoStore({ ok: true, application: data }, 201);
  } catch (error) {
    return apiErrorResponse(error);
  }
}
