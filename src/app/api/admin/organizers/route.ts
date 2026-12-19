import { NextResponse } from "next/server";
import { apiErrorResponse, jsonNoStore, readJsonBody } from "@/lib/api";
import { requireRoleApi } from "@/lib/auth";
import { verifyOrganizerSchema } from "@/lib/schemas";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function PATCH(request: Request) {
  try {
    await requireRoleApi(["admin"]);
    const parsed = verifyOrganizerSchema.safeParse(await readJsonBody(request));
    if (!parsed.success) {
      return NextResponse.json({ error: "Status KYC tidak valid." }, { status: 400 });
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json(
        { error: "Konfigurasi Supabase belum tersedia." },
        { status: 503 },
      );
    }

    const { data, error } = await supabase
      .from("organizers")
      .update({ kyc_status: parsed.data.status })
      .eq("id", parsed.data.organizerId)
      .select("id,kyc_status")
      .maybeSingle<{ id: string; kyc_status: string }>();
    if (error) {
      return NextResponse.json({ error: "Status KYC gagal diperbarui." }, { status: 400 });
    }
    if (!data) {
      return NextResponse.json({ error: "Organizer tidak ditemukan." }, { status: 404 });
    }

    return jsonNoStore({ ok: true, organizer: data });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
