import { NextResponse } from "next/server";
import { apiErrorResponse, jsonNoStore, readJsonBody } from "@/lib/api";
import { requireRoleApi } from "@/lib/auth";
import {
  adminBulkApproveSchema,
  adminEventDecisionSchema,
} from "@/lib/schemas";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function PATCH(request: Request) {
  try {
    await requireRoleApi(["admin"]);
    const body = await readJsonBody(request);
    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json(
        { error: "Konfigurasi Supabase belum tersedia." },
        { status: 503 },
      );
    }

    if (body && typeof body === "object" && "eventIds" in body) {
      const parsed = adminBulkApproveSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: "Daftar event tidak valid." }, { status: 400 });
      }
      const { data, error } = await supabase
        .from("events")
        .update({ status: "live" })
        .in("id", parsed.data.eventIds)
        .eq("status", "pending")
        .select("id");
      if (error) {
        return NextResponse.json({ error: "Bulk approve gagal." }, { status: 400 });
      }
      return jsonNoStore({
        ok: true,
        approvedIds: (data ?? []).map((row) => row.id as string),
      });
    }

    const parsed = adminEventDecisionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Aksi event tidak valid." }, { status: 400 });
    }

    const { eventId, action } = parsed.data;
    const { data: existing } = await supabase
      .from("events")
      .select("id,status")
      .eq("id", eventId)
      .maybeSingle<{ id: string; status: string }>();
    if (!existing) {
      return NextResponse.json({ error: "Event tidak ditemukan." }, { status: 404 });
    }
    if (existing.status !== "pending") {
      return NextResponse.json(
        { error: "Hanya event berstatus review yang dapat diputuskan." },
        { status: 409 },
      );
    }

    const { error } = await supabase
      .from("events")
      .update(
        action === "approve"
          ? { status: "live", rejection_reason: null }
          : { status: "rejected", rejection_reason: "Ditolak admin saat review." },
      )
      .eq("id", eventId);
    if (error) {
      return NextResponse.json({ error: "Keputusan event gagal disimpan." }, { status: 400 });
    }

    return jsonNoStore({ ok: true, eventId, status: action === "approve" ? "live" : "rejected" });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
