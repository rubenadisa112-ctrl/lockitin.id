import { NextResponse } from "next/server";
import { apiErrorResponse, jsonNoStore, readJsonBody } from "@/lib/api";
import { requireRoleApi } from "@/lib/auth";
import { planChangeSchema } from "@/lib/schemas";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { PLANS, getPlanQuota } from "@/lib/plans";

export async function POST(request: Request) {
  try {
    const user = await requireRoleApi(["organizer"]);
    if (!user.organizerId) {
      return NextResponse.json(
        { error: "Akun organizer belum terhubung ke komunitas." },
        { status: 403 },
      );
    }

    const parsed = planChangeSchema.safeParse(await readJsonBody(request));
    if (!parsed.success) {
      return NextResponse.json({ error: "Paket tidak valid." }, { status: 400 });
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json(
        { error: "Konfigurasi Supabase belum tersedia." },
        { status: 503 },
      );
    }

    const { data: owned } = await supabase
      .from("organizers")
      .select("id,owner_user_id")
      .eq("id", user.organizerId)
      .maybeSingle<{ id: string; owner_user_id: string | null }>();
    if (!owned || owned.owner_user_id !== user.id) {
      return NextResponse.json({ error: "Kamu tidak punya akses ke organizer ini." }, { status: 403 });
    }

    const admin = createSupabaseAdminClient();
    if (!admin) {
      return NextResponse.json(
        { error: "Konfigurasi service role Supabase belum tersedia." },
        { status: 503 },
      );
    }

    const plan = parsed.data.plan;
    const quota = getPlanQuota(plan);
    const { error } = await admin
      .from("organizers")
      .update({
        plan,
        highlight_credits: quota.highlight,
        banner_credits: quota.banner,
      })
      .eq("id", user.organizerId);
    if (error) {
      return NextResponse.json({ error: "Paket gagal diubah." }, { status: 400 });
    }

    return jsonNoStore({
      ok: true,
      plan,
      price: PLANS[plan].price,
      highlightCredits: quota.highlight,
      bannerCredits: quota.banner,
      message: `Paket ${plan} aktif. Kuota booster sudah disesuaikan.`,
    });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
