import { NextResponse } from "next/server";
import { apiErrorResponse, jsonNoStore, readJsonBody } from "@/lib/api";
import { requireRoleApi } from "@/lib/auth";
import { applicationDecisionSchema } from "@/lib/schemas";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function PATCH(request: Request) {
  try {
    await requireRoleApi(["admin"]);
    const parsed = applicationDecisionSchema.safeParse(await readJsonBody(request));
    if (!parsed.success) {
      return NextResponse.json({ error: "Data keputusan tidak valid." }, { status: 400 });
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json(
        { error: "Konfigurasi Supabase belum tersedia." },
        { status: 503 },
      );
    }

    const { data, error } = await supabase.rpc("review_organizer_application", {
      p_application_id: parsed.data.applicationId,
      p_approve: parsed.data.approve,
    });
    if (error) {
      const message = error.message === "FORBIDDEN"
        ? "Kamu tidak punya akses admin."
        : error.message || "Pengajuan gagal diproses.";
      return NextResponse.json({ error: message }, { status: 409 });
    }

    return jsonNoStore({ ok: true, result: data });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
