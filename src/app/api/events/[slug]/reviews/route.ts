import { NextResponse } from "next/server";
import { apiErrorResponse, jsonNoStore, readJsonBody } from "@/lib/api";
import { getSession, requireRoleApi } from "@/lib/auth";
import { eventReviewSchema } from "@/lib/schemas";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { EventReview } from "@/lib/types";

type RouteContext = {
  params: Promise<{ slug: string }>;
};

type SupabaseServerClient = NonNullable<
  Awaited<ReturnType<typeof createSupabaseServerClient>>
>;

type ReviewRow = {
  id: string;
  event_id: string;
  rating: number;
  comment: string;
  author_name: string;
  is_mine: boolean;
  created_at: string;
  updated_at: string;
};

function mapReview(row: ReviewRow): EventReview {
  return {
    id: row.id,
    eventId: row.event_id,
    rating: row.rating,
    comment: row.comment ?? "",
    authorName: row.author_name,
    isMine: row.is_mine,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function summarize(reviews: EventReview[]) {
  const count = reviews.length;
  const average =
    count > 0
      ? Math.round((reviews.reduce((total, review) => total + review.rating, 0) / count) * 10) / 10
      : 0;
  return { average, count };
}

async function resolveLiveEventId(supabase: SupabaseServerClient, slug: string) {
  const { data, error } = await supabase
    .from("events")
    .select("id")
    .eq("slug", slug)
    .eq("status", "live")
    .maybeSingle<{ id: string }>();
  if (error) throw error;
  return data?.id ?? null;
}

export async function GET(_request: Request, { params }: RouteContext) {
  try {
    const { slug } = await params;
    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return jsonNoStore({
        reviews: [],
        summary: { average: 0, count: 0 },
        canReview: false,
        myReview: null,
      });
    }

    const eventId = await resolveLiveEventId(supabase, slug);
    if (!eventId) {
      return NextResponse.json({ error: "Event tidak ditemukan." }, { status: 404 });
    }

    const session = await getSession().catch(() => null);
    let canReview = false;
    if (session) {
      const { data: checkedIn } = await supabase
        .from("tickets")
        .select("id")
        .eq("event_id", eventId)
        .eq("user_id", session.user.id)
        .not("checked_in_at", "is", null)
        .limit(1);
      canReview = Boolean(checkedIn && checkedIn.length > 0);
    }

    const { data, error } = await supabase.rpc("get_event_reviews", {
      p_event_id: eventId,
    });
    if (error) throw error;

    const reviews = ((data ?? []) as ReviewRow[]).map(mapReview);
    const myReview = reviews.find((review) => review.isMine) ?? null;

    return jsonNoStore({
      reviews,
      summary: summarize(reviews),
      canReview,
      myReview,
    });
  } catch (error) {
    return apiErrorResponse(error);
  }
}

export async function POST(request: Request, { params }: RouteContext) {
  try {
    await requireRoleApi(["user", "organizer", "admin"]);
    const { slug } = await params;

    const parsed = eventReviewSchema.safeParse(await readJsonBody(request));
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Ulasan tidak valid." },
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

    const eventId = await resolveLiveEventId(supabase, slug);
    if (!eventId) {
      return NextResponse.json({ error: "Event tidak ditemukan." }, { status: 404 });
    }

    const { error } = await supabase.rpc("submit_event_review", {
      p_event_id: eventId,
      p_rating: parsed.data.rating,
      p_comment: parsed.data.comment,
    });
    if (error) {
      if (error.message.includes("NOT_ELIGIBLE")) {
        return NextResponse.json(
          { error: "Ulasan hanya bisa ditulis peserta yang sudah check-in." },
          { status: 403 },
        );
      }
      throw error;
    }

    return jsonNoStore({ ok: true });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
