import { NextResponse } from "next/server";
import { apiErrorResponse, jsonNoStore, readJsonBody } from "@/lib/api";
import { requireRoleApi } from "@/lib/auth";
import { boosterSchema } from "@/lib/schemas";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { BOOST } from "@/lib/plans";
import type { PlanName } from "@/lib/types";

type OrganizerBoostRow = {
  id: string;
  plan: PlanName;
  highlight_credits: number;
  banner_credits: number;
};

type EventBoostRow = {
  id: string;
  organizer_id: string;
  status: string;
  category: string;
  highlight: boolean;
  banner: boolean;
  target_interests: string[] | null;
};

export async function POST(request: Request) {
  try {
    const user = await requireRoleApi(["organizer"]);
    if (!user.organizerId) {
      return NextResponse.json(
        { error: "Akun organizer belum terhubung ke komunitas." },
        { status: 403 },
      );
    }

    const parsed = boosterSchema.safeParse(await readJsonBody(request));
    if (!parsed.success) {
      return NextResponse.json({ error: "Data booster tidak valid." }, { status: 400 });
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json(
        { error: "Konfigurasi Supabase belum tersedia." },
        { status: 503 },
      );
    }

    const { data: organizer } = await supabase
      .from("organizers")
      .select("id,plan,highlight_credits,banner_credits")
      .eq("id", user.organizerId)
      .maybeSingle<OrganizerBoostRow>();
    if (!organizer) {
      return NextResponse.json({ error: "Organizer tidak ditemukan." }, { status: 404 });
    }

    const { eventId, type, extraInterest } = parsed.data;
    const { data: event } = await supabase
      .from("events")
      .select("id,organizer_id,status,category,highlight,banner,target_interests")
      .eq("id", eventId)
      .maybeSingle<EventBoostRow>();
    if (!event) {
      return NextResponse.json({ error: "Event tidak ditemukan." }, { status: 404 });
    }
    if (event.organizer_id !== organizer.id) {
      return NextResponse.json({ error: "Kamu tidak punya akses ke event ini." }, { status: 403 });
    }
    if (event.status !== "live") {
      return NextResponse.json({ error: "Pilih acara yang sedang tayang." }, { status: 409 });
    }
    if (organizer.plan === "Starter") {
      return NextResponse.json(
        { error: "Paket Starter tidak bisa memasang iklan. Upgrade ke Pro atau Business." },
        { status: 403 },
      );
    }
    if (type === "highlight" && event.highlight) {
      return NextResponse.json({ error: "Acara ini sudah berstatus Sorotan." }, { status: 409 });
    }
    if (type === "banner" && event.banner) {
      return NextResponse.json({ error: "Acara ini sudah terpasang sebagai banner." }, { status: 409 });
    }

    const credits = type === "highlight" ? organizer.highlight_credits : organizer.banner_credits;
    const isFree = credits > 0;
    const price = BOOST[type];
    const canExtra = organizer.plan === "Business" && type === "banner";
    const targetInterests =
      type === "banner"
        ? [
            event.category,
            ...(canExtra && extraInterest && extraInterest !== event.category ? [extraInterest] : []),
          ]
        : event.target_interests ?? [];

    const admin = createSupabaseAdminClient();
    if (!admin) {
      return NextResponse.json(
        { error: "Konfigurasi service role Supabase belum tersedia." },
        { status: 503 },
      );
    }

    const { error: eventError } = await admin
      .from("events")
      .update(
        type === "highlight"
          ? { highlight: true }
          : { banner: true, target_interests: targetInterests },
      )
      .eq("id", eventId)
      .eq("organizer_id", organizer.id);
    if (eventError) {
      return NextResponse.json({ error: "Booster gagal diaktifkan." }, { status: 400 });
    }

    if (isFree) {
      const { error: creditError } = await admin
        .from("organizers")
        .update(
          type === "highlight"
            ? { highlight_credits: organizer.highlight_credits - 1 }
            : { banner_credits: organizer.banner_credits - 1 },
        )
        .eq("id", organizer.id);
      if (creditError) {
        await admin
          .from("events")
          .update(
            type === "highlight"
              ? { highlight: false }
              : { banner: false, target_interests: event.target_interests ?? [] },
          )
          .eq("id", eventId);
        return NextResponse.json({ error: "Kuota booster gagal diperbarui." }, { status: 400 });
      }
    }

    const label = type === "highlight" ? "Highlight" : "Banner";
    return jsonNoStore({
      ok: true,
      type,
      highlight: type === "highlight" ? true : event.highlight,
      banner: type === "banner" ? true : event.banner,
      targetInterests,
      highlightCredits: type === "highlight" && isFree ? organizer.highlight_credits - 1 : organizer.highlight_credits,
      bannerCredits: type === "banner" && isFree ? organizer.banner_credits - 1 : organizer.banner_credits,
      message: isFree
        ? `${label} gratis aktif.`
        : `${label} aktif dengan biaya demo Rp${price.toLocaleString("id-ID")}.`,
    });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
