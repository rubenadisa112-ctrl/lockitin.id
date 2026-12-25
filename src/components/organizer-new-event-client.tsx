"use client";

import Link from "next/link";
import { FormEvent, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Eye,
  MapPin,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
  XCircle,
} from "lucide-react";
import { useDemo } from "@/components/demo-provider";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { areas, categories } from "@/lib/data";
import {
  PLANS,
  SERVICE_FEE_PER_TICKET,
  formatPlanRate,
  getBuyerTotal,
  getOrganizerNet,
  getPlanFee,
  getServiceFee,
} from "@/lib/plans";
import { getPayoutBreakdown, getPayoutSchedule } from "@/lib/payouts";
import type {
  Area,
  EventCategory,
  EventItem,
  EventValidation,
} from "@/lib/types";
import { REVIEW_RESULT_META, validateEvent } from "@/lib/validation";
import { cn, formatIDR } from "@/lib/utils";

type FormState = {
  title: string;
  category: string;
  area: string;
  date: string;
  time: string;
  endTime: string;
  capacity: string;
  price: string;
  venue: string;
  tagline: string;
  description: string;
  schedule: string;
};

const initialForm: FormState = {
  title: "",
  category: "Seni & Budaya",
  area: "Denpasar",
  date: "2027-02-06",
  time: "15:00",
  endTime: "17:30",
  capacity: "24",
  price: "75000",
  venue: "",
  tagline: "",
  description: "",
  schedule: "Sabtu, 6 Februari 2027 · 15:00–17:30 WITA",
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

function initialsOf(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "OR"
  );
}

export default function NewEventPage() {
  const {
    events,
    plan,
    activeOrganizer,
    activeOrganizerId,
    submitEvent,
    showToast,
  } = useDemo();
  const [form, setForm] = useState<FormState>(initialForm);
  const [submitted, setSubmitted] = useState<EventItem | null>(null);
  const [validation, setValidation] = useState<EventValidation | null>(null);
  const [error, setError] = useState("");

  const price = Math.max(Number(form.price) || 0, 0);
  const capacity = Math.min(Math.max(Number(form.capacity) || 0, 1), 100);
  const fee = useMemo(() => getPlanFee(price, plan), [plan, price]);
  const net = useMemo(() => getOrganizerNet(price, plan), [plan, price]);
  const serviceFee = getServiceFee(price, 1);
  const buyerTotal = getBuyerTotal(price, 1);
  const payout = getPayoutSchedule(activeOrganizer.trustLevel);
  const payoutBreakdown = getPayoutBreakdown(net, activeOrganizer.trustLevel);
  const activeCount = events.filter(
    (event) =>
      event.organizerId === activeOrganizerId && event.status === "live",
  ).length;
  const maxActive = PLANS[plan].maxActive;
  const quotaReached = maxActive !== null && activeCount >= maxActive;
  const quotaFullMessage =
    "Paket Gratis maksimal 3 acara aktif. Upgrade di tab Paket dan booster.";

  function update(field: keyof FormState, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (quotaReached) {
      setError(quotaFullMessage);
      showToast(quotaFullMessage);
      return;
    }

    if (!form.title.trim() || !form.venue.trim() || !form.tagline.trim()) {
      setError("Nama event, lokasi, dan tagline wajib diisi.");
      return;
    }

    if (!form.schedule.trim() || /menyusul/i.test(form.schedule)) {
      setError("Jadwal lengkap wajib diisi dan tidak boleh “menyusul”.");
      return;
    }

    if (price > 0 && price < 10000) {
      setError("Harga tiket berbayar minimal Rp 10.000. Isi 0 untuk event gratis.");
      return;
    }

    const now = Date.now();
    const nextEvent: EventItem = {
      id: `evt-${now.toString(36)}`,
      slug: `event-${slugify(form.title) || "baru"}-${now.toString(36)}`,
      title: form.title.trim(),
      tagline: form.tagline.trim(),
      description:
        form.description.trim() ||
        `${form.tagline.trim()} Bersama ${activeOrganizer.name} di ${form.venue.trim()}, ${form.area}.`,
      category: form.category as EventCategory,
      area: form.area as Area,
      venue: form.venue.trim(),
      address: `${form.venue.trim()}, ${form.area}, Bali`,
      date: `${form.date}T${form.time}:00+08:00`,
      endTime: form.endTime,
      schedule: form.schedule.trim(),
      price,
      capacity,
      sold: 0,
      checkInRate: 0,
      image:
        "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1400&q=82",
      imageAlt: `${form.title.trim()} bersama ${activeOrganizer.name}`,
      host: {
        name: activeOrganizer.name,
        handle: activeOrganizer.handle,
        bio: `Komunitas lokal di ${form.area} yang rutin mengadakan acara untuk warga dan pendatang baru.`,
        initials: initialsOf(activeOrganizer.name),
        color: "#7F3F2E",
        verified: activeOrganizer.kycStatus === "verified",
        eventsHosted:
          events.filter((item) => item.organizerId === activeOrganizerId).length +
          12,
        instagram: "https://instagram.com",
      },
      organizerId: activeOrganizerId,
      status: "review",
      highlight: false,
      banner: false,
      targetInterests: [],
      highlights: [
        `${form.category} bersama komunitas lokal`,
        `Kelompok kecil maksimal ${capacity} peserta`,
        "Waktu untuk kenalan dan ngobrol santai",
      ],
      includes: ["Akses acara", "Pendampingan komunitas"],
      goodToKnow: [
        "Datang 10 menit lebih awal untuk registrasi.",
        "Kabari kebutuhan khusus saat check-in.",
      ],
    };

    const result = await submitEvent(nextEvent);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    const savedEvent = result.event ?? nextEvent;
    setSubmitted(savedEvent);
    setValidation(validateEvent(savedEvent, events, activeOrganizer));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (submitted && validation) {
    const meta = REVIEW_RESULT_META[validation.result];
    return (
      <>
        <SiteHeader variant="dashboard" />
        <main className="flex-1">
          <div className="mx-auto max-w-[760px] px-5 py-14 sm:px-8">
            <div className="text-center">
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-[16px] bg-success-soft text-success-text">
                <CheckCircle2 className="h-8 w-8" />
              </span>
              <p className="mt-6 lx-eyebrow text-success-text">
                {submitted.status === "live"
                  ? "Event berhasil dibuat dan langsung tayang"
                  : "Acara masuk antrean review"}
              </p>
              <h1 className="type-h1 mt-3 tracking-[-0.04em] text-ink">
                {submitted.status === "live"
                  ? "Acara kamu sudah live."
                  : "Validasi otomatis selesai."}
              </h1>
              <p className="type-support mx-auto mt-4 max-w-[530px] text-muted">
                {submitted.status === "live"
                  ? "Di mode demo, acara baru langsung tayang di beranda agar bisa langsung diuji oleh peserta."
                  : "Sistem sudah memeriksa KYC, kapasitas, kata-kata penipuan, kelengkapan informasi, dan duplikasi."}
              </p>
            </div>

            <div className="mt-8 rounded-[16px] border border-line bg-paper p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="lx-eyebrow text-muted">
                    Hasil validasi
                  </p>
                  <h2 className="type-h2 mt-1.5 tracking-[-0.035em] text-ink">
                    {submitted.title}
                  </h2>
                </div>
                <span
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full px-3.5 py-2 type-label",
                    meta.tone,
                  )}
                >
                  <span className={cn("h-2 w-2 rounded-full", meta.dot)} />
                  {meta.label}
                </span>
              </div>

              <div className="type-label mt-4 flex flex-wrap gap-2 uppercase tabular-nums tracking-[0.1em]">
                <span className="rounded-full bg-subtle px-2.5 py-1 text-accent">
                  {submitted.category}
                </span>
                <span className="rounded-full bg-subtle px-2.5 py-1 text-accent">
                  {submitted.area}
                </span>
                <span className="rounded-full bg-subtle px-2.5 py-1 text-accent">
                  {submitted.capacity} kursi
                </span>
                <span className="rounded-full bg-subtle px-2.5 py-1 text-accent">
                  {submitted.price === 0 ? "Gratis" : formatIDR(submitted.price)}
                </span>
                <span className="rounded-full bg-subtle px-2.5 py-1 text-accent">
                  {submitted.status === "live" ? "Live" : "Draft review"}
                </span>
              </div>

              <div className="mt-5 space-y-2.5 border-t border-line pt-5">
                {validation.checks.map((check) => (
                  <div
                    key={check.key}
                    className={cn(
                      "flex items-start gap-3 rounded-2xl p-3.5",
                      check.passed ? "bg-secondary/40" : "bg-danger-soft",
                    )}
                  >
                    {check.passed ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success-text" />
                    ) : (
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-danger-text" />
                    )}
                    <div className="min-w-0">
                      <p className="type-action flex flex-wrap items-center gap-2 text-ink">
                        {check.name}
                        {check.required ? (
                          <span className="rounded-full bg-paper px-2 py-0.5 type-label uppercase tracking-[0.08em] text-accent">
                            Wajib
                          </span>
                        ) : (
                          <span className="rounded-full bg-paper px-2 py-0.5 type-label uppercase tracking-[0.08em] text-muted">
                            Tambahan
                          </span>
                        )}
                      </p>
                      <p className="type-support mt-1 text-muted">
                        {check.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {validation.result === "auto" ? (
                <p className="type-support mt-4 rounded-2xl bg-secondary p-4 text-accent">
                  Semua pemeriksaan lolos. Acara berstatus antrean prioritas dan siap
                  disetujui admin. Setelah disetujui, acara langsung tayang di beranda.
                </p>
              ) : (
                <p className="type-support mt-4 rounded-2xl bg-warning-soft p-4 text-warning-text">
                  {validation.result === "risky"
                    ? "Acara ditandai berisiko karena kata-kata penipuan. Admin perlu memeriksa manual sebelum bisa menyetujui."
                    : validation.result === "held"
                      ? "Ada syarat wajib yang belum terpenuhi (KYC atau kapasitas). Admin tidak bisa menyetujui sebelum ini beres."
                      : "Ada pemeriksaan tambahan yang belum lolos. Admin perlu mengecek detail acara sebelum menyetujui."}
                </p>
              )}

              <div className="type-label mt-5 grid gap-3 border-t border-line pt-5 tabular-nums sm:grid-cols-3">
                <div>
                  <p className="type-label uppercase tracking-[0.12em] text-muted">
                    Tanggal
                  </p>
                  <p className="mt-1 font-extrabold text-ink">
                    {submitted.date.slice(0, 10)} · {form.time} WITA
                  </p>
                </div>
                <div>
                  <p className="type-label uppercase tracking-[0.12em] text-muted">
                    Paket organizer
                  </p>
                  <p className="mt-1 font-extrabold text-ink">{plan}</p>
                </div>
                <div>
                  <p className="type-label uppercase tracking-[0.12em] text-muted">
                    Slot aktif terpakai
                  </p>
                  <p className="mt-1 font-extrabold text-ink">
                    {activeCount} / {maxActive === null ? "∞" : maxActive}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href={`/events/${submitted.slug}`}
                className="type-action inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-5 text-on-primary transition-all hover:-translate-y-0.5 hover:bg-primary-hover"
              >
                Lihat halaman event
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/organizer"
                className="type-action inline-flex h-12 items-center justify-center gap-2 rounded-full border border-line bg-paper px-5 text-ink transition-colors hover:bg-subtle"
              >
                Kembali ke dashboard
              </Link>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(null);
                  setValidation(null);
                  setForm(initialForm);
                }}
                className="type-action inline-flex h-12 items-center justify-center gap-2 rounded-full border border-line bg-paper px-5 text-ink transition-colors hover:bg-subtle"
              >
                Buat event lain
              </button>
            </div>
          </div>
        </main>
        <SiteFooter />
      </>
    );
  }

  return (
    <>
      <SiteHeader variant="dashboard" />
      <main className="flex-1">
        <div className="mx-auto max-w-[1120px] px-5 pb-20 pt-8 sm:px-8">
          <Link
            href="/organizer"
            className="type-action inline-flex items-center gap-1.5 text-muted transition-colors hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke dashboard
          </Link>

          <div className="mt-5 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-[700px]">
              <p className="lx-eyebrow text-muted">
                Buat event · {activeOrganizer.name}
              </p>
              <h1 className="type-h1 mt-3 tracking-[-0.04em] text-ink">
                Mulai dari ide kecil, lalu lockitin.
              </h1>
              <p className="type-support mt-4 text-muted">
                Isi detail acara, jam, kapasitas, dan harga. Setelah dikirim, sistem langsung
                memvalidasi acara dan memasukkannya ke antrean review admin.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-primary px-3 py-1.5 type-label uppercase tracking-[0.12em] text-on-primary">
                Paket {plan}
              </span>
              <span
                className={cn(
                  "rounded-full px-3 py-1.5 type-label uppercase tabular-nums tracking-[0.12em]",
                  quotaReached ? "bg-danger-soft text-danger-text" : "bg-secondary text-accent",
                )}
              >
                {activeCount} / {maxActive === null ? "∞" : maxActive} acara aktif
              </span>
            </div>
          </div>

          {quotaReached ? (
            <div className="type-support mt-5 flex flex-col gap-3 rounded-2xl bg-danger-soft px-4 py-3.5 text-danger-text sm:flex-row sm:items-center sm:justify-between">
              <span>{quotaFullMessage}</span>
              <Link
                href="/organizer"
                className="type-action inline-flex h-9 w-fit items-center rounded-full bg-primary px-4 text-on-primary"
              >
                Buka Paket & booster
              </Link>
            </div>
          ) : null}

          <form
            onSubmit={handleSubmit}
            className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_350px]"
          >
            <div className="space-y-5">
              <section className="rounded-[16px] border border-line bg-paper p-5 sm:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="lx-eyebrow text-muted">
                      Detail acara
                    </p>
                    <h2 className="type-h3 mt-1.5 text-ink">
                      Apa yang akan terjadi?
                    </h2>
                  </div>
                  <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-secondary text-accent">
                    <Sparkles className="h-5 w-5" />
                  </span>
                </div>

                <div className="mt-5 space-y-4">
                  <label className="block">
                    <span className="type-label text-ink">Nama event</span>
                    <input
                      type="text"
                      required
                      value={form.title}
                      onChange={(event) => update("title", event.target.value)}
                      placeholder="Contoh: Clay Date: Handbuilding Workshop"
                      className="mt-2 h-12 w-full rounded-2xl border border-field-border bg-field px-4 text-base font-medium text-ink outline-none transition-colors placeholder:text-muted focus:border-primary"
                    />
                    <span className="mt-1.5 block type-label text-muted">
                      Minimal 10 karakter supaya mudah dikenali.
                    </span>
                  </label>

                  <label className="block">
                    <span className="type-label text-ink">Tagline singkat</span>
                    <input
                      type="text"
                      required
                      value={form.tagline}
                      onChange={(event) => update("tagline", event.target.value)}
                      placeholder="Satu kalimat yang bikin orang penasaran"
                      className="mt-2 h-12 w-full rounded-2xl border border-field-border bg-field px-4 text-base font-medium text-ink outline-none transition-colors placeholder:text-muted focus:border-primary"
                    />
                  </label>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block">
                      <span className="type-label text-ink">Kategori</span>
                      <select
                        value={form.category}
                        onChange={(event) => update("category", event.target.value)}
                        className="mt-2 h-12 w-full rounded-2xl border border-field-border bg-field px-4 text-base font-medium text-ink outline-none focus:border-primary"
                      >
                        {categories
                          .filter((item) => item !== "Semua")
                          .map((item) => (
                            <option key={item} value={item}>
                              {item}
                            </option>
                          ))}
                      </select>
                    </label>
                    <label className="block">
                      <span className="type-label text-ink">Area</span>
                      <select
                        value={form.area}
                        onChange={(event) => update("area", event.target.value)}
                        className="mt-2 h-12 w-full rounded-2xl border border-field-border bg-field px-4 text-base font-medium text-ink outline-none focus:border-primary"
                      >
                        {areas
                          .filter((item) => item !== "Semua area")
                          .map((item) => (
                            <option key={item} value={item}>
                              {item}
                            </option>
                          ))}
                      </select>
                    </label>
                  </div>

                  <label className="block">
                    <span className="type-label text-ink">Deskripsi</span>
                    <textarea
                      rows={4}
                      value={form.description}
                      onChange={(event) => update("description", event.target.value)}
                      placeholder="Ceritakan suasana acara, siapa yang cocok datang, dan apa yang akan dilakukan."
                      className="mt-2 w-full resize-y rounded-2xl border border-field-border bg-field px-4 py-3 text-base font-medium leading-6 text-ink outline-none transition-colors placeholder:text-muted focus:border-primary"
                    />
                    <span className="mt-1.5 block type-label text-muted">
                      Minimal 30 karakter agar lolos pemeriksaan kelengkapan.
                    </span>
                  </label>
                </div>
              </section>

              <section className="rounded-[16px] border border-line bg-paper p-5 sm:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="lx-eyebrow text-muted">
                      Waktu & lokasi
                    </p>
                    <h2 className="type-h3 mt-1.5 text-ink">
                      Kapan dan di mana?
                    </h2>
                  </div>
                  <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary-soft text-accent">
                    <CalendarDays className="h-5 w-5" />
                  </span>
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-4">
                  <label className="block sm:col-span-2">
                    <span className="type-label text-ink">Tanggal</span>
                    <input
                      type="date"
                      required
                      value={form.date}
                      onChange={(event) => update("date", event.target.value)}
                      className="mt-2 h-12 w-full rounded-2xl border border-field-border bg-field px-4 text-base font-medium text-ink outline-none focus:border-primary"
                    />
                  </label>
                  <label className="block">
                    <span className="type-label text-ink">Jam mulai</span>
                    <input
                      type="time"
                      required
                      value={form.time}
                      onChange={(event) => update("time", event.target.value)}
                      className="mt-2 h-12 w-full rounded-2xl border border-field-border bg-field px-4 text-base font-medium text-ink outline-none focus:border-primary"
                    />
                  </label>
                  <label className="block">
                    <span className="type-label text-ink">Jam selesai</span>
                    <input
                      type="time"
                      required
                      value={form.endTime}
                      onChange={(event) => update("endTime", event.target.value)}
                      className="mt-2 h-12 w-full rounded-2xl border border-field-border bg-field px-4 text-base font-medium text-ink outline-none focus:border-primary"
                    />
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="type-label text-ink">Nama tempat</span>
                    <input
                      type="text"
                      required
                      value={form.venue}
                      onChange={(event) => update("venue", event.target.value)}
                      placeholder="Contoh: Studio Tanah"
                      className="mt-2 h-12 w-full rounded-2xl border border-field-border bg-field px-4 text-base font-medium text-ink outline-none transition-colors placeholder:text-muted focus:border-primary"
                    />
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="type-label text-ink">
                      Jadwal lengkap
                    </span>
                    <input
                      type="text"
                      required
                      value={form.schedule}
                      onChange={(event) => update("schedule", event.target.value)}
                      placeholder="Sabtu, 6 Februari 2027 · 15:00–17:30 WITA"
                      className="mt-2 h-12 w-full rounded-2xl border border-field-border bg-field px-4 text-base font-medium text-ink outline-none transition-colors placeholder:text-muted focus:border-primary"
                    />
                  </label>
                </div>
              </section>

              <section className="rounded-[16px] border border-line bg-paper p-5 sm:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="lx-eyebrow text-muted">
                      Tiket & kapasitas
                    </p>
                    <h2 className="type-h3 mt-1.5 text-ink">
                      Atur kursi dan harga
                    </h2>
                  </div>
                  <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-warning-soft text-warning-text">
                    <Wallet className="h-5 w-5" />
                  </span>
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="type-label text-ink">Kapasitas kursi</span>
                    <div className="relative mt-2">
                      <Users className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                      <input
                        type="number"
                        min={1}
                        max={100}
                        required
                        value={form.capacity}
                        onChange={(event) =>
                          update("capacity", event.target.value)
                        }
                        className="h-12 w-full rounded-2xl border border-field-border bg-field pl-11 pr-4 text-base font-medium text-ink outline-none focus:border-primary"
                      />
                    </div>
                    <span className="mt-1.5 block type-label text-muted">
                      Rentang micro-event yang lolos otomatis: 20–35 kursi.
                    </span>
                  </label>
                  <label className="block">
                    <span className="type-label text-ink">
                      Harga dasar tiket (Rp)
                    </span>
                    <div className="relative mt-2">
                      <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 type-label text-muted">
                        Rp
                      </span>
                      <input
                        type="number"
                        min={0}
                        step={5000}
                        required
                        value={form.price}
                        onChange={(event) => update("price", event.target.value)}
                        className="h-12 w-full rounded-2xl border border-field-border bg-field pl-11 pr-4 text-base font-medium text-ink outline-none focus:border-primary"
                      />
                    </div>
                    <span className="mt-1.5 block type-label text-muted">
                      Isi 0 untuk event gratis. Harga wajar maksimal Rp250.000.
                    </span>
                  </label>
                </div>

                <div className="mt-5 grid gap-3 rounded-2xl bg-subtle p-4 tabular-nums sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <p className="type-label uppercase tracking-[0.12em] text-muted">
                      Kamu terima bersih
                    </p>
                    <p className="mt-1 font-body text-[1.125rem] font-semibold leading-[1.3] tabular-nums text-accent">
                      {price === 0 ? "Gratis" : formatIDR(net)}
                    </p>
                  </div>
                  <div>
                    <p className="type-label uppercase tracking-[0.12em] text-muted">
                      Komisi {plan}
                    </p>
                    <p className="mt-1 font-body text-[1.125rem] font-semibold leading-[1.3] tabular-nums text-ink">
                      {formatIDR(fee)}
                    </p>
                  </div>
                  <div>
                    <p className="type-label uppercase tracking-[0.12em] text-muted">
                      Biaya layanan pembeli
                    </p>
                    <p className="mt-1 font-body text-[1.125rem] font-semibold leading-[1.3] tabular-nums text-ink">
                      {serviceFee === 0 ? "Rp 0" : formatIDR(serviceFee)}
                    </p>
                  </div>
                  <div>
                    <p className="type-label uppercase tracking-[0.12em] text-muted">
                      Pembeli membayar
                    </p>
                    <p className="mt-1 font-body text-[1.125rem] font-semibold leading-[1.3] tabular-nums text-ink">
                      {price === 0 ? "Gratis" : formatIDR(buyerTotal)}
                    </p>
                  </div>
                </div>
                <p className="type-support mt-3 flex items-start gap-2 text-muted">
                  <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
                  Komisi {formatPlanRate(PLANS[plan].rate)} dipotong dari harga tiket
                  organizer. Pembeli membayar harga tiket + biaya layanan flat{" "}
                  {formatIDR(SERVICE_FEE_PER_TICKET)} per tiket berbayar. Event gratis dan
                  tiket refund bebas biaya layanan.
                </p>
                <p className="type-support mt-2 flex items-start gap-2 text-muted">
                  <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
                  Simulasi pencairan {payout.label}: Tahap 1 {formatIDR(payoutBreakdown.stage1)}{" "}
                  di {payout.stage1Timing} ({payout.stage1Percent}% dana bersih,{" "}
                  {payout.stage1Cap === null
                    ? "tanpa batas"
                    : `maks. ${formatIDR(payout.stage1Cap)}`}
                  ) dan Tahap 2{" "}
                  {formatIDR(payoutBreakdown.stage2)} di {payout.stage2Timing} setelah check-in
                  QR. {payout.scheduleNote}
                </p>
              </section>

              {error ? (
                <p className="type-support rounded-2xl bg-danger-soft px-4 py-3 text-danger-text">
                  {error}
                </p>
              ) : null}

              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="submit"
                  className="type-action inline-flex h-13 items-center justify-center gap-2 rounded-full bg-primary px-6 text-on-primary shadow-sm transition-all hover:-translate-y-0.5 hover:bg-primary-hover active:translate-y-0"
                >
                  Kirim & validasi otomatis
                  <ArrowRight className="h-4 w-4" />
                </button>
                <Link
                  href="/organizer"
                  className="type-action inline-flex h-13 items-center justify-center rounded-full border border-line bg-paper px-6 text-ink transition-colors hover:bg-subtle"
                >
                  Batal
                </Link>
              </div>
            </div>

            <aside className="lg:sticky lg:top-24 lg:self-start">
              <div className="rounded-[16px] border border-line bg-paper p-5 shadow-[0_22px_55px_-40px_rgba(0,0,0,0.25)]">
                <div className="flex items-center justify-between">
                  <p className="lx-eyebrow text-muted">
                    Preview kartu event
                  </p>
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-subtle text-accent">
                    <Eye className="h-4 w-4" />
                  </span>
                </div>

                <div className="mt-4 overflow-hidden rounded-[16px] border border-line">
                  <div className="relative flex h-[160px] items-center justify-center bg-inverse">

                    <div className="relative text-center text-on-inverse">
                      <span className="inline-flex rounded-full bg-on-inverse/15 px-3 py-1 type-label uppercase tracking-[0.13em]">
                        {form.category}
                      </span>
                      <p className="type-h3 mt-3">
                        {form.title || "Nama event kamu"}
                      </p>
                    </div>
                    <span className="absolute left-3 top-3 rounded-full bg-primary-soft px-2.5 py-1 type-label uppercase tracking-[0.1em] text-ink">
                      Draft review
                    </span>
                  </div>
                  <div className="p-4">
                    <p className="type-label flex items-center gap-1.5 text-muted">
                      <MapPin className="h-3.5 w-3.5 text-accent" />
                      {form.area} · {form.venue || "Nama tempat"}
                    </p>
                    <h3 className="type-h3 mt-2 tracking-[-0.02em] text-ink">
                      {form.title || "Judul event yang menarik"}
                    </h3>
                    <p className="type-support mt-1.5 line-clamp-2 text-muted">
                      {form.tagline ||
                        "Tagline singkat yang menjelaskan suasana acara."}
                    </p>
                    <div className="mt-4 flex items-end justify-between border-t border-line pt-3">
                      <div>
                        <p className="type-label uppercase tracking-[0.12em] text-muted">
                          Tiket
                        </p>
                        <p className="mt-0.5 font-body text-base font-semibold leading-[1.3] tabular-nums text-ink">
                          {price === 0 ? "Gratis" : formatIDR(price)}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-subtle px-2.5 py-1 type-label tabular-nums text-accent">
                        <Users className="h-3 w-3" />
                        {capacity} kursi
                      </span>
                    </div>
                  </div>
                </div>

                <div className="type-support mt-4 flex items-start gap-2 rounded-2xl bg-secondary p-3.5 text-accent">
                  <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0" />
                  Event baru tampil setelah validasi otomatis dan persetujuan admin.
                </div>

                <div className="type-label mt-4 space-y-2 border-t border-line pt-4 tabular-nums text-muted">
                  <p className="flex items-center gap-2">
                    <Clock3 className="h-3.5 w-3.5" />
                    {form.date} · {form.time}–{form.endTime} WITA
                  </p>
                  <p className="flex items-center gap-2">
                    <Users className="h-3.5 w-3.5" />
                    {capacity} kursi tersedia
                  </p>
                  <p className="flex items-center gap-2">
                    <Wallet className="h-3.5 w-3.5" />
                    Payout bersih {price === 0 ? "Gratis" : formatIDR(net)}
                  </p>
                </div>
              </div>
            </aside>
          </form>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
