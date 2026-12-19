import { NextResponse } from "next/server";
import { apiErrorResponse, jsonNoStore, readJsonBody } from "@/lib/api";
import { requireRoleApi } from "@/lib/auth";
import { eventCreateSchema, eventUpdateSchema } from "@/lib/schemas";
import { PLANS } from "@/lib/plans";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  mapEvent,
  mapOrganizer,
  type EventRow,
  type OrganizerRow,
} from "@/lib/db";

const fallbackImage =
  "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1400&q=82";

function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

async function resolveOrganizer(
  supabase: NonNullable<Awaited<ReturnType<typeof createSupabaseServerClient>>>,
  user: { role: string; organizerId: string | null },
) {
  if (user.role === "organizer") {
    if (!user.organizerId) return null;
    const { data, error } = await supabase
      .from("organizers")
      .select("*")
      .eq("id", user.organizerId)
      .maybeSingle<OrganizerRow>();
    if (error || !data) return null;
    return data;
  }

  if (user.role === "admin") {
    const { data, error } = await supabase
      .from("organizers")
      .select("*")
      .order("id")
      .limit(1)
      .maybeSingle<OrganizerRow>();
    if (error || !data) return null;
    return data;
  }

  return null;
}

export async function POST(request: Request) {
  try {
    const user = await requireRoleApi(["organizer", "admin"]);
    const parsed = eventCreateSchema.safeParse(await readJsonBody(request));
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Data event belum lengkap atau tidak valid." },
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

    const organizer = await resolveOrganizer(supabase, user);
    if (!organizer) {
      return NextResponse.json(
        { error: "Akun organizer belum terhubung ke komunitas." },
        { status: 403 },
      );
    }

    const maxActive = PLANS[organizer.plan].maxActive;
    if (maxActive !== null) {
      const { count, error: countError } = await supabase
        .from("events")
        .select("id", { count: "exact", head: true })
        .eq("organizer_id", organizer.id)
        .eq("status", "live");
      if (countError) {
        return NextResponse.json(
          { error: "Kuota event gagal diperiksa. Coba lagi." },
          { status: 503 },
        );
      }
      if ((count ?? 0) >= maxActive) {
        return NextResponse.json(
          {
            error: `Paket ${organizer.plan} maksimal ${maxActive} acara aktif. Upgrade paket untuk membuat event baru.`,
          },
          { status: 403 },
        );
      }
    }

    const input = parsed.data;
    const id = `evt-${crypto.randomUUID().slice(0, 12)}`;
    const row = {
      id,
      organizer_id: organizer.id,
      slug: `${slugify(input.title) || "event"}-${id.slice(4, 10)}`,
      title: input.title,
      tagline: input.tagline,
      description:
        input.description ||
        `${input.tagline} Bersama ${organizer.name} di ${input.venue}, ${input.area}.`,
      category: input.category,
      area: input.area,
      venue: input.venue,
      address: `${input.venue}, ${input.area}, Bali`,
      date: input.date,
      time: input.time,
      end_time: input.endTime,
      schedule: input.schedule,
      price: input.price,
      capacity: input.capacity,
      base_sold: 0,
      base_check_in_rate: 0,
      status: "pending",
      highlight: false,
      banner: false,
      target_interests: [],
      image: fallbackImage,
      image_alt: `${input.title} bersama ${organizer.name}`,
      highlights: [
        `${input.category} bersama komunitas lokal`,
        `Kelompok kecil maksimal ${input.capacity} peserta`,
        "Waktu untuk kenalan dan ngobrol santai",
      ],
      includes: ["Akses acara", "Pendampingan komunitas"],
      good_to_know: [
        "Datang 10 menit lebih awal untuk registrasi.",
        "Kabari kebutuhan khusus saat check-in.",
      ],
      featured: false,
      badge: null,
    };

    const { data, error } = await supabase
      .from("events")
      .insert(row)
      .select("*")
      .single<EventRow>();
    if (error || !data) {
      return NextResponse.json(
        { error: "Event gagal dikirim. Coba lagi." },
        { status: 400 },
      );
    }

    return jsonNoStore(
      {
      event: mapEvent(data, organizer ?? undefined, { sold: 0, checkedIn: 0 }),
        organizer: mapOrganizer(organizer),
      },
      201,
    );
  } catch (error) {
    return apiErrorResponse(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await requireRoleApi(["organizer", "admin"]);
    const id = new URL(request.url).searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "id event wajib diisi." }, { status: 400 });
    }

    const parsed = eventUpdateSchema.safeParse(await readJsonBody(request));
    if (!parsed.success || Object.keys(parsed.data).length === 0) {
      return NextResponse.json({ error: "Data perubahan tidak valid." }, { status: 400 });
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json(
        { error: "Konfigurasi Supabase belum tersedia." },
        { status: 503 },
      );
    }

    const { data: existing } = await supabase
      .from("events")
      .select("id,organizer_id")
      .eq("id", id)
      .maybeSingle<{ id: string; organizer_id: string }>();
    if (!existing) {
      return NextResponse.json({ error: "Event tidak ditemukan." }, { status: 404 });
    }
    if (
      user.role !== "admin" &&
      (user.role !== "organizer" || user.organizerId !== existing.organizer_id)
    ) {
      return NextResponse.json({ error: "Kamu tidak punya akses ke event ini." }, { status: 403 });
    }

    const input = parsed.data;
    const updates: Record<string, unknown> = {};
    for (const key of [
      "title",
      "tagline",
      "description",
      "category",
      "area",
      "venue",
      "date",
      "time",
      "schedule",
      "capacity",
      "price",
    ] as const) {
      if (input[key] !== undefined) updates[key] = input[key];
    }
    if (input.endTime !== undefined) updates.end_time = input.endTime;

    const { data, error } = await supabase
      .from("events")
      .update(updates)
      .eq("id", id)
      .select("*")
      .single<EventRow>();
    if (error || !data) {
      return NextResponse.json({ error: "Event gagal diperbarui." }, { status: 400 });
    }

    const { data: organizer } = await supabase
      .from("organizers")
      .select("*")
      .eq("id", data.organizer_id)
      .maybeSingle<OrganizerRow>();

    return jsonNoStore({
      event: mapEvent(data, organizer ?? undefined, { sold: 0, checkedIn: 0 }),
    });
  } catch (error) {
    return apiErrorResponse(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await requireRoleApi(["organizer", "admin"]);
    const id = new URL(request.url).searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "id event wajib diisi." }, { status: 400 });
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json(
        { error: "Konfigurasi Supabase belum tersedia." },
        { status: 503 },
      );
    }

    const { data: existing } = await supabase
      .from("events")
      .select("id,organizer_id")
      .eq("id", id)
      .maybeSingle<{ id: string; organizer_id: string }>();
    if (!existing) {
      return NextResponse.json({ error: "Event tidak ditemukan." }, { status: 404 });
    }
    if (
      user.role !== "admin" &&
      (user.role !== "organizer" || user.organizerId !== existing.organizer_id)
    ) {
      return NextResponse.json({ error: "Kamu tidak punya akses ke event ini." }, { status: 403 });
    }

    const { error } = await supabase.from("events").delete().eq("id", id);
    if (error) {
      return NextResponse.json({ error: "Event gagal dihapus." }, { status: 400 });
    }

    return jsonNoStore({ ok: true });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
