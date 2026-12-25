import "server-only";

import { cache } from "react";
import { DEMO_MODE } from "@/lib/config";
import { getSession, type Session } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseEnv } from "@/lib/supabase/env";
import {
  events as seedEvents,
  organizers as seedOrganizers,
} from "@/lib/data";
import { normalizeTrustLevel } from "@/lib/payouts";
import type {
  Area,
  EventCategory,
  EventItem,
  Interest,
  KycStatus,
  Organizer,
  OrganizerApplication,
  PlanName,
} from "@/lib/types";

export type OrganizerRow = {
  id: string;
  owner_user_id: string | null;
  name: string;
  handle: string;
  plan: PlanName;
  kyc_status: KycStatus;
  trust_level: number | null;
  highlight_credits: number;
  banner_credits: number;
  bio: string;
  initials: string;
  color: string;
  instagram: string;
  events_hosted_base: number;
};

export type EventRow = {
  id: string;
  organizer_id: string;
  slug: string;
  title: string;
  tagline: string;
  description: string;
  category: EventCategory;
  area: Area;
  venue: string;
  address: string;
  date: string;
  time: string;
  end_time: string;
  schedule: string;
  price: number;
  capacity: number;
  base_sold: number;
  base_check_in_rate: number;
  status: "pending" | "live" | "rejected";
  highlight: boolean;
  banner: boolean;
  target_interests: string[] | null;
  image: string | null;
  image_alt: string | null;
  highlights: string[] | null;
  includes: string[] | null;
  good_to_know: string[] | null;
  featured: boolean;
  badge: string | null;
};

type ApplicationRow = {
  id: string;
  user_id: string;
  community_name: string;
  handle: string;
  instagram: string;
  status: "pending" | "approved" | "rejected";
  created_at: string;
};

export type AppData = {
  session: Session | null;
  organizers: Organizer[];
  events: EventItem[];
  applications: OrganizerApplication[];
  activeOrganizerId: string;
};

const fallbackEvents: EventItem[] = seedEvents
  .filter((event) => event.status === "live")
  .map((event) => ({
    ...event,
    targetInterests: [...event.targetInterests],
  }));

export function mapOrganizer(row: OrganizerRow): Organizer {
  return {
    id: row.id,
    name: row.name,
    handle: row.handle,
    plan: row.plan,
    kycStatus: row.kyc_status,
    trustLevel: normalizeTrustLevel(row.trust_level),
    highlightCredits: row.highlight_credits,
    bannerCredits: row.banner_credits,
    ownerUserId: row.owner_user_id,
  };
}

export function mapEvent(
  row: EventRow,
  organizer: OrganizerRow | undefined,
  stats: { sold: number; checkedIn: number },
  reviews?: { average: number; reviewCount: number },
): EventItem {
  const sold = row.base_sold + stats.sold;
  const checkInRate =
    stats.sold > 0
      ? Math.round((stats.checkedIn / stats.sold) * 100)
      : row.base_check_in_rate;

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    tagline: row.tagline,
    description: row.description,
    category: row.category,
    area: row.area,
    venue: row.venue,
    address: row.address || `${row.venue}, ${row.area}, Bali`,
    date: `${row.date}T${row.time}:00+08:00`,
    endTime: row.end_time,
    schedule: row.schedule,
    price: row.price,
    capacity: row.capacity,
    sold,
    checkInRate,
    image:
      row.image ||
      "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1400&q=82",
    imageAlt: row.image_alt || `${row.title} di ${row.venue}`,
    host: {
      name: organizer?.name ?? "Organizer lockitin",
      handle: organizer?.handle ?? "@lockitin",
      bio: organizer?.bio || "Komunitas lokal di Bali yang rutin mengadakan acara.",
      initials: organizer?.initials || "OR",
      color: organizer?.color || "#A45D45",
      verified: organizer?.kyc_status === "verified",
      eventsHosted: organizer?.events_hosted_base ?? 0,
      instagram: organizer?.instagram || "https://instagram.com",
    },
    organizerId: row.organizer_id,
    status: row.status === "pending" ? "review" : row.status,
    highlight: row.highlight,
    banner: row.banner,
    targetInterests: (row.target_interests ?? []) as Interest[],
    highlights: row.highlights ?? [],
    includes: row.includes ?? [],
    goodToKnow: row.good_to_know ?? [],
    featured: row.featured,
    badge: row.badge ?? undefined,
    rating: reviews?.average,
    reviewCount: reviews?.reviewCount ?? 0,
  };
}

export const getAppData = cache(async (): Promise<AppData> => {
  if (DEMO_MODE) {
    const fallbackOrganizers = seedOrganizers.map((organizer) => ({
      ...organizer,
      highlightCredits: 1,
      bannerCredits: 0,
    }));
    return {
      session: null,
      organizers: fallbackOrganizers,
      events: fallbackEvents,
      applications: [],
      activeOrganizerId: fallbackOrganizers[0]?.id ?? "org-dapur-pasar",
    };
  }

  const session = await getSession().catch(() => null);
  const env = getSupabaseEnv();

  if (!env) {
    const fallbackOrganizers = seedOrganizers.map((organizer) => ({
      ...organizer,
      highlightCredits: 1,
      bannerCredits: 0,
    }));
    return {
      session,
      organizers: fallbackOrganizers,
      events: fallbackEvents,
      applications: [],
      activeOrganizerId: fallbackOrganizers[0]?.id ?? "org-dapur-pasar",
    };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      session,
      organizers: [],
      events: [],
      applications: [],
      activeOrganizerId: "",
    };
  }

  const [organizerResult, eventResult, applicationResult] = await Promise.all([
    supabase
      .from("organizers")
      .select(
        "id,owner_user_id,name,handle,plan,kyc_status,trust_level,highlight_credits,banner_credits,bio,initials,color,instagram,events_hosted_base",
      )
      .order("name"),
    supabase.from("events").select("*").order("created_at", { ascending: false }),
    session?.user.role === "admin"
      ? supabase
          .from("organizer_applications")
          .select("id,user_id,community_name,handle,instagram,status,created_at")
          .order("created_at", { ascending: false })
      : Promise.resolve({ data: [], error: null }),
  ]);

  if (organizerResult.error) throw organizerResult.error;
  if (eventResult.error) throw eventResult.error;
  if (applicationResult.error) throw applicationResult.error;

  const organizerRows = (organizerResult.data ?? []) as OrganizerRow[];
  const eventRows = (eventResult.data ?? []) as EventRow[];
  const applicationRows = (applicationResult.data ?? []) as ApplicationRow[];
  const organizerById = new Map(organizerRows.map((row) => [row.id, row]));

  let statsByEvent = new Map<string, { sold: number; checkedIn: number }>();
  let reviewsByEvent = new Map<string, { average: number; reviewCount: number }>();
  if (eventRows.length > 0) {
    const eventIds = eventRows.map((row) => row.id);
    const [statsResult, reviewsResult] = await Promise.all([
      supabase.rpc("event_ticket_stats", { p_event_ids: eventIds }),
      supabase.rpc("event_review_summary", { p_event_ids: eventIds }),
    ]);
    if (!statsResult.error && Array.isArray(statsResult.data)) {
      statsByEvent = new Map(
        (
          statsResult.data as Array<{ event_id: string; sold: number; checked_in: number }>
        ).map((item) => [
          item.event_id,
          { sold: item.sold, checkedIn: item.checked_in },
        ]),
      );
    }
    if (!reviewsResult.error && Array.isArray(reviewsResult.data)) {
      reviewsByEvent = new Map(
        (
          reviewsResult.data as Array<{
            event_id: string;
            average: number | string;
            review_count: number;
          }>
        ).map((item) => [
          item.event_id,
          { average: Number(item.average), reviewCount: Number(item.review_count) },
        ]),
      );
    }
  }

  const organizers = organizerRows.map(mapOrganizer);
  const events = eventRows.map((row) =>
    mapEvent(
      row,
      organizerById.get(row.organizer_id),
      statsByEvent.get(row.id) ?? { sold: 0, checkedIn: 0 },
      reviewsByEvent.get(row.id),
    ),
  );

  let activeOrganizerId = "";
  if (session?.user.role === "organizer") {
    activeOrganizerId =
      organizers.find((organizer) => organizer.ownerUserId === session.user.id)?.id ??
      organizers[0]?.id ??
      "";
  } else {
    activeOrganizerId =
      organizers.find((organizer) => organizer.id === "org-dapur-pasar")?.id ??
      organizers[0]?.id ??
      "";
  }

  return {
    session,
    organizers,
    events,
    applications: applicationRows.map((row) => ({
      id: row.id,
      userId: row.user_id,
      communityName: row.community_name,
      handle: row.handle,
      instagram: row.instagram,
      status: row.status,
      createdAt: row.created_at,
    })),
    activeOrganizerId,
  };
});

export const getMyOrganizerApplications = cache(async (userId: string) => {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("organizer_applications")
    .select("id,user_id,community_name,handle,instagram,status,created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw error;

  return ((data ?? []) as ApplicationRow[]).map((row) => ({
    id: row.id,
    userId: row.user_id,
    communityName: row.community_name,
    handle: row.handle,
    instagram: row.instagram,
    status: row.status,
    createdAt: row.created_at,
  }));
});

export const getTicketsForUser = cache(async (userId: string) => {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("tickets")
    .select("id,user_id,event_id,order_id,ticket_code,attendee_name,attendee_email,attendee_phone,checked_in_at,created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw error;

  return (data ?? []).map((row) => ({
    id: row.id as string,
    userId: row.user_id as string,
    eventId: row.event_id as string,
    orderId: row.order_id as string,
    ticketCode: row.ticket_code as string,
    attendeeName: row.attendee_name as string,
    attendeeEmail: row.attendee_email as string,
    attendeePhone: (row.attendee_phone as string | null) ?? "",
    checkedInAt: (row.checked_in_at as string | null) ?? null,
    createdAt: row.created_at as string,
  }));
});
