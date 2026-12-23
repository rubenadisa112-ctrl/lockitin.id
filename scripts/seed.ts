import { existsSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { events as seedEvents, organizers as seedOrganizers } from "../src/lib/data";
import { getPlanQuota } from "../src/lib/plans";
import type { EventItem, Organizer, PlanName, Role } from "../src/lib/types";

if (existsSync(".env.local")) {
  process.loadEnvFile(".env.local");
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
if (!url || !serviceRoleKey) {
  throw new Error(
    "NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY wajib ada di .env.local.",
  );
}

const supabase = createClient(url, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

function requirePassword(name: string) {
  const value = process.env[name]?.trim();
  if (!value || value.length < 8) {
    throw new Error(`${name} wajib diisi dan minimal 8 karakter.`);
  }
  return value;
}

function parseEmails(name: string) {
  return (process.env[name] ?? "")
    .split(",")
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);
}

async function findAuthUser(email: string) {
  let page = 1;
  while (page <= 20) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 200 });
    if (error) throw error;
    const match = data.users.find((user) => user.email?.toLowerCase() === email);
    if (match) return match;
    if (data.users.length < 200) return null;
    page += 1;
  }
  return null;
}

async function ensureAccount(email: string, password: string, name: string, role: Role) {
  const existing = await findAuthUser(email);
  let userId: string;

  if (existing) {
    userId = existing.id;
    const { error } = await supabase.auth.admin.updateUserById(existing.id, {
      password,
      email_confirm: true,
      user_metadata: { name },
    });
    if (error) throw error;
  } else {
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { name },
    });
    if (error || !data.user) throw error ?? new Error(`Gagal membuat akun ${email}.`);
    userId = data.user.id;
  }

  const { error: profileError } = await supabase.from("profiles").upsert(
    { id: userId, email, name, role, interests: [] },
    { onConflict: "id" },
  );
  if (profileError) throw profileError;

  return userId;
}

function organizerRow(organizer: Organizer, seedHost?: EventItem["host"]) {
  const quota = getPlanQuota(organizer.plan);
  return {
    id: organizer.id,
    name: organizer.name,
    handle: organizer.handle,
    plan: organizer.plan as PlanName,
    kyc_status: organizer.kycStatus,
    trust_level: organizer.trustLevel,
    highlight_credits: quota.highlight,
    banner_credits: quota.banner,
    bio: seedHost?.bio ?? `Komunitas lokal di Bali yang rutin mengadakan acara.`,
    initials: seedHost?.initials ?? organizer.name.slice(0, 2).toUpperCase(),
    color: seedHost?.color ?? "#A45D45",
    instagram: seedHost?.instagram ?? "https://instagram.com",
    events_hosted_base: seedHost?.eventsHosted ?? 0,
  };
}

function eventRow(event: EventItem) {
  const time = event.date.includes("T") ? event.date.slice(11, 16) : "00:00";
  return {
    id: event.id,
    organizer_id: event.organizerId,
    slug: event.slug,
    title: event.title,
    tagline: event.tagline,
    description: event.description,
    category: event.category,
    area: event.area,
    venue: event.venue,
    address: event.address,
    date: event.date.slice(0, 10),
    time,
    end_time: event.endTime,
    schedule: event.schedule,
    price: event.price,
    capacity: event.capacity,
    base_sold: Math.min(event.sold, event.capacity),
    base_check_in_rate: event.checkInRate,
    status: event.status === "review" ? "pending" : event.status,
    highlight: event.highlight,
    banner: event.banner,
    target_interests: event.targetInterests,
    image: event.image,
    image_alt: event.imageAlt,
    highlights: event.highlights,
    includes: event.includes,
    good_to_know: event.goodToKnow,
    featured: event.featured ?? false,
    badge: event.badge ?? null,
  };
}

async function seed() {
  const adminEmails = parseEmails("ADMIN_EMAILS");
  if (adminEmails.length === 0) {
    throw new Error("ADMIN_EMAILS wajib berisi minimal satu email admin.");
  }
  const adminPassword = requirePassword("ADMIN_PASSWORD");

  const adminIds: string[] = [];
  for (const email of adminEmails) {
    const userId = await ensureAccount(email, adminPassword, "Admin lockitin", "admin");
    adminIds.push(userId);
  }

  const hostByOrganizer = new Map<string, EventItem["host"]>();
  for (const event of seedEvents) {
    if (!hostByOrganizer.has(event.organizerId)) hostByOrganizer.set(event.organizerId, event.host);
  }

  const organizerRows = seedOrganizers.map((organizer) =>
    organizerRow(organizer, hostByOrganizer.get(organizer.id)),
  );
  const { error: organizerError } = await supabase
    .from("organizers")
    .upsert(organizerRows, { onConflict: "id", ignoreDuplicates: true });
  if (organizerError) throw organizerError;

  const organizerEmails = parseEmails("ORGANIZER_EMAILS");
  const organizerIds: string[] = [];
  if (organizerEmails.length > 0) {
    const organizerPassword = requirePassword("ORGANIZER_PASSWORD");
    const mappings = new Map<string, string>();
    for (const entry of (process.env.ORGANIZER_ASSIGNMENTS ?? "").split(",")) {
      const [email, organizerId] = entry.split("=").map((value) => value.trim());
      if (email && organizerId) mappings.set(email.toLowerCase(), organizerId);
    }

    for (let index = 0; index < organizerEmails.length; index += 1) {
      const email = organizerEmails[index];
      const organizerId = mappings.get(email) ?? seedOrganizers[index]?.id;
      if (!organizerId) continue;
      const organizer = seedOrganizers.find((item) => item.id === organizerId);
      if (!organizer) {
        throw new Error(`Organizer ${organizerId} untuk ${email} tidak ditemukan.`);
      }

      const userId = await ensureAccount(
        email,
        organizerPassword,
        `${organizer.name} · Organizer`,
        "organizer",
      );
      organizerIds.push(userId);

      const { error } = await supabase
        .from("organizers")
        .update({ owner_user_id: userId })
        .eq("id", organizerId);
      if (error) throw error;
    }
  }

  for (const event of seedEvents) {
    const { error } = await supabase
      .from("events")
      .upsert(eventRow(event), { onConflict: "id" });
    if (error) throw error;
  }

  process.stdout.write(
    `Seed selesai: ${adminIds.length} admin, ${organizerIds.length} organizer, ` +
      `${seedOrganizers.length} organizer profil, ${seedEvents.length} event.\n`,
  );
}

seed().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  process.stderr.write(`Seed gagal: ${message}\n`);
  process.exit(1);
});
