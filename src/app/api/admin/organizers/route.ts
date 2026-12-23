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
      return NextResponse.json(
        { error: "Status KYC atau level kepercayaan tidak valid." },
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

    const update: { kyc_status?: string; trust_level?: number } = {};
    if (parsed.data.status !== undefined) update.kyc_status = parsed.data.status;
    if (parsed.data.trustLevel !== undefined) update.trust_level = parsed.data.trustLevel;

    const { data, error } = await supabase
      .from("organizers")
      .update(update)
      .eq("id", parsed.data.organizerId)
      .select("id,kyc_status,trust_level")
      .maybeSingle<{ id: string; kyc_status: string; trust_level: number }>();
    if (error) {
      return NextResponse.json({ error: "Organizer gagal diperbarui." }, { status: 400 });
    }
    if (!data) {
      return NextResponse.json({ error: "Organizer tidak ditemukan." }, { status: 404 });
    }

    return jsonNoStore({
      ok: true,
      organizer: data,
      message:
        parsed.data.trustLevel !== undefined
          ? `Level kepercayaan diatur ke Level ${data.trust_level}.`
          : undefined,
    });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
