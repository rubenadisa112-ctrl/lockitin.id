"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  BarChart3,
  Check,
  CheckCircle2,
  Clock3,
  Eye,
  Megaphone,
  Plus,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";
import { useDemo } from "@/components/demo-provider";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { interests as allInterests } from "@/lib/data";
import {
  BOOST,
  PLANS,
  formatPlanRate,
  getOrganizerNet,
  getPlanFee,
  getReach,
  planOrder,
} from "@/lib/plans";
import type { Interest, PlanName } from "@/lib/types";
import {
  cn,
  formatCompactIDR,
  formatEventDateShort,
  formatIDR,
} from "@/lib/utils";

const statusStyles: Record<string, string> = {
  live: "bg-secondary text-accent",
  review: "bg-warning-soft text-warning-text",
  rejected: "bg-danger-soft text-danger-text",
};

const statusLabels: Record<string, string> = {
  live: "Live",
  review: "Review",
  rejected: "Ditolak",
};

type Tab = "ringkasan" | "paket";
type BoosterType = "highlight" | "banner";

export default function OrganizerPage() {
  const {
    events,
    plan,
    activeOrganizer,
    activeOrganizerId,
    highlightCredits,
    bannerCredits,
    changePlan,
    activateBooster,
    showToast,
  } = useDemo();
  const [tab, setTab] = useState<Tab>("ringkasan");
  const [boosterEventId, setBoosterEventId] = useState("");
  const [boosterType, setBoosterType] = useState<BoosterType>("highlight");
  const [extraInterest, setExtraInterest] = useState<Interest | "">("");

  const organizerEvents = useMemo(
    () => events.filter((event) => event.organizerId === activeOrganizerId),
    [activeOrganizerId, events],
  );
  const liveEvents = useMemo(
    () => organizerEvents.filter((event) => event.status === "live"),
    [organizerEvents],
  );

  useEffect(() => {
    const applyHash = () => {
      const hash = window.location.hash;
      if (hash !== "#paket" && hash !== "#kyc") return;
      setTab("paket");
      window.setTimeout(() => {
        document
          .getElementById(hash.slice(1))
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 80);
    };
    applyHash();
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, []);

  const totalSold = liveEvents.reduce((sum, event) => sum + event.sold, 0);
  const totalCapacity = liveEvents.reduce((sum, event) => sum + event.capacity, 0);
  const gmv = liveEvents.reduce((sum, event) => sum + event.price * event.sold, 0);
  const netRevenue = liveEvents.reduce(
    (sum, event) => sum + getOrganizerNet(event.price, plan) * event.sold,
    0,
  );
  const totalFee = gmv - netRevenue;
  const fillRate = totalCapacity > 0 ? Math.round((totalSold / totalCapacity) * 100) : 0;
  const ratedEvents = liveEvents.filter((event) => event.checkInRate > 0);
  const avgCheckIn =
    ratedEvents.length > 0
      ? Math.round(
          ratedEvents.reduce((sum, event) => sum + event.checkInRate, 0) /
            ratedEvents.length,
        )
      : 0;
  const selectedPlan = PLANS[plan];
  const quota = selectedPlan.maxActive;
  const quotaReached = quota !== null && liveEvents.length >= quota;
  const selectedEvent =
    liveEvents.find((event) => event.id === boosterEventId) ?? liveEvents[0];
  const boosterFree =
    boosterType === "highlight" ? highlightCredits > 0 : bannerCredits > 0;
  const boosterPrice = BOOST[boosterType];
  const alreadyBoosted =
    boosterType === "highlight"
      ? Boolean(selectedEvent?.highlight)
      : Boolean(selectedEvent?.banner);
  const canUseExtraInterest = plan === "Business" && boosterType === "banner";

  async function handleActivateBooster() {
    if (!selectedEvent) return;
    const result = await activateBooster(
      selectedEvent.id,
      boosterType,
      canUseExtraInterest ? extraInterest : "",
    );
    if (!result.ok) showToast(result.message);
  }

  return (
    <>
      <SiteHeader variant="dashboard" />
      <main className="flex-1">
        <div className="mx-auto max-w-[1180px] px-5 pb-20 pt-9 sm:px-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-accent">
                Dashboard organizer
              </p>
              <h1 className="mt-2 font-display text-[46px] leading-[0.92] tracking-[-0.03em] text-ink sm:text-[58px]">
                Halo, {activeOrganizer.name}.
              </h1>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-primary px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-on-primary">
                  Paket {plan}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-accent">
                  <ShieldCheck className="h-3 w-3" />
                  KYC {activeOrganizer.kycStatus}
                </span>
                <span className="text-xs font-semibold text-muted">
                  {activeOrganizer.handle}
                </span>
              </div>
              <p className="mt-3 max-w-[600px] text-sm leading-6 text-muted">
                Semua kursi dan omzet dihitung real-time dari event live milikmu. Fee paket
                dipotong dari nilai tiket sebelum payout, bukan ditambahkan ke pembeli.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link
                href="/organizer/new"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-primary px-5 text-sm font-bold text-on-primary shadow-sm transition-all hover:-translate-y-0.5 hover:bg-primary-hover"
              >
                <Plus className="h-4 w-4" />
                Buat event baru
              </Link>
              <button
                type="button"
                onClick={() => {
                  setTab("paket");
                  window.setTimeout(() => {
                    document
                      .getElementById("paket")
                      ?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }, 20);
                }}
                className="inline-flex h-12 items-center gap-2 rounded-full border border-line bg-paper px-5 text-sm font-bold text-ink transition-colors hover:bg-subtle"
              >
                <Megaphone className="h-4 w-4" />
                Paket & booster
              </button>
            </div>
          </div>

          <div className="mt-8 flex w-fit gap-1 rounded-full border border-line bg-paper p-1">
            {(
              [
                { id: "ringkasan", label: "Ringkasan" },
                { id: "paket", label: "Paket & Booster" },
              ] as Array<{ id: Tab; label: string }>
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={cn(
                  "rounded-full px-4 py-2 text-xs font-bold transition-colors",
                  tab === item.id
                    ? "bg-primary text-on-primary"
                    : "text-muted hover:text-ink",
                )}
              >
                {item.label}
              </button>
            ))}
          </div>

          {tab === "ringkasan" ? (
            <>
              <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  {
                    label: "GMV live",
                    value: formatCompactIDR(gmv),
                    note: `${liveEvents.length} event live · sebelum fee paket`,
                    icon: BarChart3,
                    accent: "bg-secondary text-accent",
                  },
                  {
                    label: "Payout organizer",
                    value: formatCompactIDR(netRevenue),
                    note: `Setelah fee ${formatPlanRate(selectedPlan.rate)} sebesar ${formatCompactIDR(totalFee)}`,
                    icon: Wallet,
                    accent: "bg-success-soft text-success-text",
                  },
                  {
                    label: "Tiket terjual",
                    value: `${totalSold}`,
                    note: `${fillRate}% dari ${totalCapacity} kursi live`,
                    icon: Users,
                    accent: "bg-primary-soft text-accent",
                  },
                  {
                    label: "Kuota event aktif",
                    value: quota === null ? `${liveEvents.length} / ∞` : `${liveEvents.length} / ${quota}`,
                    note:
                      quota === null
                        ? "Tanpa batas untuk paket ini"
                        : quotaReached
                          ? "Kuota penuh. Upgrade untuk menambah acara."
                          : `${quota - liveEvents.length} slot tersisa`,
                    icon: TrendingUp,
                    accent: "bg-secondary text-primary-strong",
                  },
                ].map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <div
                      key={stat.label}
                      className="rounded-[24px] border border-line bg-paper p-5"
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-[11px] font-bold uppercase tracking-[0.13em] text-muted">
                          {stat.label}
                        </p>
                        <span
                          className={cn(
                            "flex h-9 w-9 items-center justify-center rounded-xl",
                            stat.accent,
                          )}
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                      </div>
                      <p className="mt-5 text-[32px] font-extrabold leading-none tracking-[-0.04em] text-ink">
                        {stat.value}
                      </p>
                      <p className="mt-2 text-[11px] leading-5 text-muted">{stat.note}</p>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 grid gap-5 lg:grid-cols-[1.35fr_0.65fr]">
                <section className="rounded-[28px] border border-line bg-paper p-5 sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="flex items-center gap-2 text-sm font-extrabold text-ink">
                        <BarChart3 className="h-4 w-4 text-accent" />
                        Kinerja per event live
                      </p>
                      <p className="mt-1 text-xs text-muted">
                        Omzet, fee paket {plan}, dan estimasi payout bersih
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-[11px] font-bold text-accent">
                      <TrendingUp className="h-3.5 w-3.5" />
                      {fillRate}% kursi terisi
                    </span>
                  </div>

                  <div className="mt-5 space-y-3">
                    {liveEvents.length === 0 ? (
                      <p className="rounded-2xl bg-subtle px-4 py-6 text-center text-sm text-muted">
                        Belum ada event live. Buat event baru untuk mulai berjualan.
                      </p>
                    ) : (
                      liveEvents.map((event) => {
                        const gross = event.price * event.sold;
                        const fee = getPlanFee(event.price, plan) * event.sold;
                        const net = gross - fee;
                        const percent = Math.round(
                          (event.sold / event.capacity) * 100,
                        );
                        return (
                          <div
                            key={event.id}
                            className="rounded-2xl border border-line bg-subtle/70 p-4"
                          >
                            <div className="flex flex-wrap items-start justify-between gap-3">
                              <div className="min-w-0">
                                <p className="text-sm font-extrabold text-ink">
                                  {event.title}
                                </p>
                                <p className="mt-1 text-[11px] text-muted">
                                  {event.category} · {event.area} ·{" "}
                                  {formatEventDateShort(event.date)}
                                </p>
                              </div>
                              <div className="flex items-center gap-2">
                                {event.highlight ? (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2 py-1 text-[10px] font-extrabold text-ink">
                                    <Sparkles className="h-3 w-3" />
                                    Sorotan
                                  </span>
                                ) : null}
                                {event.banner ? (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2 py-1 text-[10px] font-extrabold text-on-primary">
                                    <Megaphone className="h-3 w-3" />
                                    Banner
                                  </span>
                                ) : null}
                              </div>
                            </div>
                            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-subtle">
                              <div
                                className={cn(
                                  "h-full rounded-full",
                                  percent >= 80 ? "bg-primary" : "bg-primary",
                                )}
                                style={{ width: `${Math.min(100, percent)}%` }}
                              />
                            </div>
                            <div className="mt-3 grid gap-2 text-[11px] sm:grid-cols-4">
                              <div>
                                <p className="font-bold uppercase tracking-[0.1em] text-muted">
                                  Terjual
                                </p>
                                <p className="mt-0.5 font-extrabold text-ink">
                                  {event.sold}/{event.capacity}
                                </p>
                              </div>
                              <div>
                                <p className="font-bold uppercase tracking-[0.1em] text-muted">
                                  Omzet
                                </p>
                                <p className="mt-0.5 font-extrabold text-ink">
                                  {formatIDR(gross)}
                                </p>
                              </div>
                              <div>
                                <p className="font-bold uppercase tracking-[0.1em] text-muted">
                                  Fee {plan}
                                </p>
                                <p className="mt-0.5 font-extrabold text-accent">
                                  − {formatIDR(fee)}
                                </p>
                              </div>
                              <div>
                                <p className="font-bold uppercase tracking-[0.1em] text-muted">
                                  Payout bersih
                                </p>
                                <p className="mt-0.5 font-extrabold text-accent">
                                  {formatIDR(net)}
                                </p>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </section>

                <div className="space-y-5">
                  <section
                    id="payout"
                    className="scroll-mt-28 rounded-[28px] border border-line bg-inverse p-5 text-on-inverse sm:p-6"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-on-inverse/60">
                        Estimasi payout
                      </p>
                      <span className="rounded-full bg-on-inverse/10 px-2.5 py-1 text-[10px] font-bold text-on-inverse-accent">
                        50 / 50
                      </span>
                    </div>
                    <p className="mt-4 font-display text-[38px] leading-none tracking-[-0.02em]">
                      {formatIDR(Math.round(netRevenue * 0.5))}
                    </p>
                    <p className="mt-1.5 text-xs text-on-inverse/60">
                      Milestone H-2 (50%) dari total bersih {formatIDR(netRevenue)}
                    </p>

                    <div className="mt-6 space-y-4">
                      <div className="relative border-l border-on-inverse/20 pl-5">
                        <span className="absolute -left-[5px] top-1 h-2.5 w-2.5 rounded-full bg-on-inverse-accent" />
                        <p className="text-[10px] font-bold uppercase tracking-[0.13em] text-on-inverse-accent">
                          H-2 · Cair 50%
                        </p>
                        <p className="mt-1 text-sm font-extrabold">
                          {formatIDR(Math.round(netRevenue * 0.5))}
                        </p>
                        <p className="mt-1 text-[11px] leading-5 text-on-inverse/60">
                          Untuk pembelian bahan, konsumsi, dan operasional hari-H.
                        </p>
                      </div>
                      <div className="relative border-l border-on-inverse/20 pl-5">
                        <span className="absolute -left-[5px] top-1 h-2.5 w-2.5 rounded-full bg-primary" />
                        <p className="text-[10px] font-bold uppercase tracking-[0.13em] text-on-inverse-accent">
                          H+1 · Cair 50%
                        </p>
                        <p className="mt-1 text-sm font-extrabold">
                          {formatIDR(netRevenue - Math.round(netRevenue * 0.5))}
                        </p>
                        <p className="mt-1 text-[11px] leading-5 text-on-inverse/60">
                          Otomatis setelah check-in QR tercatat dan tidak ada sengketa.
                        </p>
                      </div>
                    </div>

                    <div className="mt-6 rounded-2xl bg-on-inverse/8 p-3.5 text-[11px] leading-5 text-on-inverse/70">
                      <span className="font-bold text-on-inverse">Catatan:</span> payout dan
                      perpindahan paket adalah simulasi demo. Di produksi, pencairan memakai
                      disbursement payment gateway setelah verifikasi legal.
                    </div>
                  </section>

                  <section className="rounded-[26px] border border-line bg-paper p-5 sm:p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-accent">
                          Check-in
                        </p>
                        <h2 className="mt-1.5 text-lg font-extrabold text-ink">
                          Kehadiran peserta
                        </h2>
                      </div>
                      <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-subtle text-accent">
                        <ScanLine className="h-5 w-5" />
                      </span>
                    </div>
                    <p className="mt-4 font-display text-[40px] leading-none text-accent">
                      {avgCheckIn > 0 ? `${avgCheckIn}%` : "—"}
                    </p>
                    <p className="mt-2 text-xs leading-5 text-muted">
                      Rata-rata check-in dari event live yang sudah berjalan.
                    </p>
                    <Link
                      href="/check-in"
                      className="mt-5 inline-flex h-10 items-center gap-2 rounded-full bg-primary px-4 text-xs font-bold text-on-primary transition-colors hover:bg-primary-hover"
                    >
                      <ScanLine className="h-4 w-4" />
                      Buka scanner check-in
                    </Link>
                  </section>
                </div>
              </div>

              <section className="mt-6 overflow-hidden rounded-[28px] border border-line bg-paper">
                <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line px-5 py-5 sm:px-6">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-accent">
                      Event kamu
                    </p>
                    <h2 className="mt-1.5 font-display text-[34px] leading-none tracking-[-0.02em] text-ink">
                      Semua acara
                    </h2>
                  </div>
                  <Link
                    href="/organizer/new"
                    className="inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-2 text-xs font-bold text-ink transition-colors hover:bg-subtle"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Tambah event
                  </Link>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[820px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-line text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
                        <th className="px-6 py-3.5">Event</th>
                        <th className="px-4 py-3.5">Tanggal</th>
                        <th className="px-4 py-3.5">Terjual</th>
                        <th className="px-4 py-3.5">Status</th>
                        <th className="px-4 py-3.5">Check-in</th>
                        <th className="px-6 py-3.5 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {organizerEvents.map((event) => (
                        <tr
                          key={event.id}
                          className="transition-colors hover:bg-subtle/70"
                        >
                          <td className="px-6 py-4">
                            <p className="font-extrabold text-ink">{event.title}</p>
                            <p className="mt-1 text-[11px] text-muted">
                              {event.category} · {event.area}
                            </p>
                          </td>
                          <td className="px-4 py-4 text-xs font-semibold text-muted">
                            {formatEventDateShort(event.date)}
                          </td>
                          <td className="px-4 py-4 font-bold text-ink">
                            {event.sold}
                            <span className="font-medium text-muted">
                              /{event.capacity}
                            </span>
                          </td>
                          <td className="px-4 py-4">
                            <span
                              className={cn(
                                "inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em]",
                                statusStyles[event.status],
                              )}
                            >
                              {statusLabels[event.status]}
                            </span>
                          </td>
                          <td className="px-4 py-4 text-xs font-semibold text-muted">
                            {event.checkInRate > 0 ? `${event.checkInRate}%` : "—"}
                          </td>
                          <td className="px-6 py-4 text-right">
                            {event.status === "live" ? (
                              <Link
                                href={`/events/${event.slug}`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-line text-ink transition-colors hover:bg-subtle"
                                aria-label={`Lihat ${event.title}`}
                              >
                                <Eye className="h-3.5 w-3.5" />
                              </Link>
                            ) : event.status === "review" ? (
                              <Link
                                href="/admin"
                                className="inline-flex items-center gap-1 text-[11px] font-bold text-accent underline underline-offset-4"
                              >
                                Cek review
                                <ArrowUpRight className="h-3 w-3" />
                              </Link>
                            ) : (
                              <span className="text-[11px] text-muted">—</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          ) : (
            <section id="paket" className="scroll-mt-24 pt-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-accent">
                    Langganan organizer
                  </p>
                  <h2 className="mt-2 font-display text-[42px] leading-[0.94] tracking-[-0.02em] text-ink sm:text-[50px]">
                    Pilih paket sesuai skala acaramu.
                  </h2>
                  <p className="mt-3 max-w-[620px] text-sm leading-6 text-muted">
                    Fee dipotong dari harga tiket organizer. Pembeli tetap membayar harga tiket
                    saja. Perpindahan paket di demo ini langsung aktif di memori.
                  </p>
                </div>
                <span className="inline-flex w-fit items-center gap-2 rounded-full border border-line bg-paper px-4 py-2 text-xs font-bold text-ink">
                  <Wallet className="h-3.5 w-3.5 text-accent" />
                  Tagihan {plan}: {formatIDR(selectedPlan.price)}/bulan
                </span>
              </div>

              <div className="mt-6 grid gap-4 lg:grid-cols-3">
                {planOrder.map((name) => {
                  const item = PLANS[name];
                  const current = name === plan;
                  return (
                    <div
                      key={name}
                      className={cn(
                        "flex flex-col rounded-[28px] border p-5 sm:p-6",
                        current
                          ? "border-primary bg-inverse text-on-inverse shadow-[0_28px_65px_-40px_rgba(61,48,43,0.75)]"
                          : "border-line bg-paper text-ink",
                      )}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p
                            className={cn(
                              "text-[11px] font-bold uppercase tracking-[0.14em]",
                              current ? "text-on-inverse-accent" : "text-accent",
                            )}
                          >
                            {name}
                          </p>
                          <p
                            className={cn(
                              "mt-2 text-[32px] font-extrabold leading-none tracking-[-0.04em]",
                              current ? "text-on-inverse" : "text-ink",
                            )}
                          >
                            {item.price === 0 ? "Gratis" : formatIDR(item.price)}
                          </p>
                          <p
                            className={cn(
                              "mt-1 text-[11px] font-semibold",
                              current ? "text-on-inverse/55" : "text-muted",
                            )}
                          >
                            {item.price === 0 ? "selamanya" : "per bulan"}
                          </p>
                        </div>
                        {current ? (
                          <span className="rounded-full bg-primary-soft px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.1em] text-ink">
                            Aktif
                          </span>
                        ) : null}
                      </div>

                      <p
                        className={cn(
                          "mt-4 text-sm leading-6",
                          current ? "text-on-inverse/70" : "text-muted",
                        )}
                      >
                        {item.tagline}
                      </p>

                      <div
                        className={cn(
                          "mt-5 grid grid-cols-2 gap-2 rounded-2xl p-3.5 text-[11px]",
                          current ? "bg-on-inverse/8" : "bg-subtle",
                        )}
                      >
                        <div>
                          <p
                            className={cn(
                              "font-bold uppercase tracking-[0.1em]",
                              current ? "text-on-inverse/50" : "text-muted",
                            )}
                          >
                            Fee tiket
                          </p>
                          <p className="mt-1 text-sm font-extrabold">
                            {formatPlanRate(item.rate)}
                          </p>
                        </div>
                        <div>
                          <p
                            className={cn(
                              "font-bold uppercase tracking-[0.1em]",
                              current ? "text-on-inverse/50" : "text-muted",
                            )}
                          >
                            Minimum
                          </p>
                          <p className="mt-1 text-sm font-extrabold">
                            {formatIDR(item.feeMin)}
                          </p>
                        </div>
                      </div>

                      <ul className="mt-5 flex-1 space-y-2.5">
                        {item.features.map((feature) => (
                          <li
                            key={feature}
                            className={cn(
                              "flex items-start gap-2 text-xs leading-5",
                              current ? "text-on-inverse/75" : "text-ink/80",
                            )}
                          >
                            <Check
                              className={cn(
                                "mt-0.5 h-3.5 w-3.5 shrink-0",
                                current ? "text-on-inverse-accent" : "text-accent",
                              )}
                              strokeWidth={3}
                            />
                            {feature}
                          </li>
                        ))}
                      </ul>

                      <p
                        className={cn(
                          "mt-5 text-[11px]",
                          current ? "text-on-inverse/55" : "text-muted",
                        )}
                      >
                        Contoh tiket {formatIDR(100000)} → fee{" "}
                        {formatIDR(getPlanFee(100000, name))}
                      </p>

                      <button
                        type="button"
                        disabled={current}
                        onClick={() => changePlan(name as PlanName)}
                        className={cn(
                          "mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-2xl text-xs font-bold transition-all",
                          current
                            ? "cursor-default border border-on-inverse/15 bg-on-inverse/10 text-on-inverse/80"
                            : "bg-primary text-on-primary hover:-translate-y-0.5 hover:bg-primary-hover",
                        )}
                      >
                        {current ? "Paket aktif" : `Pakai paket ${name}`}
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
                <section className="rounded-[28px] border border-line bg-paper p-5 sm:p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-accent">
                        Kuota booster bulan ini
                      </p>
                      <h3 className="mt-2 text-xl font-extrabold tracking-[-0.02em] text-ink">
                        Atur sorotan & banner
                      </h3>
                    </div>
                    <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary-soft text-accent">
                      <Sparkles className="h-5 w-5" />
                    </span>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <div className="rounded-2xl bg-subtle p-4">
                      <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
                        Highlight tersisa
                      </p>
                      <p className="mt-1 text-2xl font-extrabold text-ink">
                        {highlightCredits}
                      </p>
                      <p className="mt-1 text-[11px] text-muted">
                        Harga {formatIDR(BOOST.highlight)}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-subtle p-4">
                      <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
                        Banner tersisa
                      </p>
                      <p className="mt-1 text-2xl font-extrabold text-ink">
                        {bannerCredits}
                      </p>
                      <p className="mt-1 text-[11px] text-muted">
                        Harga {formatIDR(BOOST.banner)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 space-y-3">
                    <label className="block">
                      <span className="text-xs font-bold text-ink">Pilih acara live</span>
                      <select
                        value={selectedEvent?.id ?? ""}
                        onChange={(event) => setBoosterEventId(event.target.value)}
                        className="mt-2 h-12 w-full rounded-2xl border border-field-border bg-field px-4 text-sm font-medium text-ink outline-none focus:border-primary"
                      >
                        {liveEvents.map((event) => (
                          <option key={event.id} value={event.id}>
                            {event.title}
                          </option>
                        ))}
                      </select>
                    </label>
                    <div>
                      <p className="text-xs font-bold text-ink">Jenis booster</p>
                      <div className="mt-2 grid grid-cols-2 gap-2">
                        {(
                          [
                            {
                              id: "highlight",
                              label: "Highlight",
                              icon: Sparkles,
                            },
                            { id: "banner", label: "Banner", icon: Megaphone },
                          ] as Array<{
                            id: BoosterType;
                            label: string;
                            icon: typeof Sparkles;
                          }>
                        ).map((item) => {
                          const Icon = item.icon;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => setBoosterType(item.id)}
                              className={cn(
                                "inline-flex h-11 items-center justify-center gap-2 rounded-xl border text-xs font-bold transition-colors",
                                boosterType === item.id
                                  ? "border-primary bg-secondary text-accent"
                                  : "border-line bg-paper text-ink hover:bg-subtle",
                              )}
                            >
                              <Icon className="h-4 w-4" />
                              {item.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    {canUseExtraInterest ? (
                      <label className="block">
                        <span className="flex items-center gap-1.5 text-xs font-bold text-ink">
                          <Target className="h-3.5 w-3.5 text-accent" />
                          Target minat tambahan (Business)
                        </span>
                        <select
                          value={extraInterest}
                          onChange={(event) =>
                            setExtraInterest(event.target.value as Interest | "")
                          }
                          className="mt-2 h-12 w-full rounded-2xl border border-field-border bg-field px-4 text-sm font-medium text-ink outline-none focus:border-primary"
                        >
                          <option value="">Tanpa tambahan</option>
                          {allInterests
                            .filter((interest) => interest !== selectedEvent?.category)
                            .map((interest) => (
                              <option key={interest} value={interest}>
                                {interest} · {getReach([interest]).toLocaleString("id-ID")}{" "}
                                audiens
                              </option>
                            ))}
                        </select>
                      </label>
                    ) : null}
                    {selectedEvent ? (
                      <p className="rounded-2xl bg-subtle p-3.5 text-[11px] leading-5 text-accent">
                        Target saat ini:{" "}
                        <span className="font-bold">
                          {selectedEvent.targetInterests.length > 0
                            ? selectedEvent.targetInterests.join(", ")
                            : selectedEvent.category}
                        </span>
                        . Estimasi jangkauan{" "}
                        {getReach(
                          selectedEvent.targetInterests.length > 0
                            ? selectedEvent.targetInterests
                            : [selectedEvent.category],
                        ).toLocaleString("id-ID")}{" "}
                        audiens.
                      </p>
                    ) : null}
                  </div>

                  <button
                    type="button"
                    onClick={handleActivateBooster}
                    disabled={plan === "Starter" || !selectedEvent || alreadyBoosted}
                    className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-primary px-5 text-sm font-bold text-on-primary transition-all hover:-translate-y-0.5 hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
                  >
                    {plan === "Starter"
                      ? "Upgrade paket dulu untuk pasang iklan"
                      : alreadyBoosted
                        ? `${boosterType === "highlight" ? "Highlight" : "Banner"} sudah aktif`
                        : `Aktifkan ${boosterType === "highlight" ? "Highlight" : "Banner"} · ${
                            boosterFree ? "Gratis (pakai kuota)" : formatIDR(boosterPrice)
                          }`}
                  </button>
                  {plan === "Starter" ? (
                    <p className="mt-3 text-[11px] leading-5 text-muted">
                      Paket Starter tidak memiliki booster. Naik ke Pro atau Business untuk
                      menyorot acara atau memasang banner promosi.
                    </p>
                  ) : (
                    <p className="mt-3 text-[11px] leading-5 text-muted">
                      Booster pertama memakai kuota gratis paket. Setelah kuota habis, biaya
                      demo {formatIDR(BOOST.highlight)} untuk highlight atau{" "}
                      {formatIDR(BOOST.banner)} untuk banner disimulasikan.
                    </p>
                  )}
                </section>

                <section
                  id="kyc"
                  className="scroll-mt-28 rounded-[28px] border border-line bg-paper p-5 sm:p-6"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-accent">
                        KYC & kepercayaan
                      </p>
                      <h2 className="mt-1.5 text-xl font-extrabold tracking-[-0.02em] text-ink">
                        Status verifikasi
                      </h2>
                    </div>
                    <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-secondary text-accent">
                      <ShieldCheck className="h-5 w-5" />
                    </span>
                  </div>

                  <div className="mt-5 space-y-3">
                    {[
                      { label: "KTP / paspor sesuai nama rekening", done: activeOrganizer.kycStatus === "verified" },
                      { label: "Rekening bank atas nama organizer", done: activeOrganizer.kycStatus === "verified" },
                      { label: "Instagram komunitas aktif", done: true },
                      { label: "Google Maps lokasi terverifikasi", done: activeOrganizer.kycStatus === "verified" },
                    ].map((item) => (
                      <div
                        key={item.label}
                        className="flex items-center gap-2.5 text-sm text-ink/85"
                      >
                        {item.done ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-success-text" />
                        ) : (
                          <Clock3 className="h-4 w-4 shrink-0 text-warning-text" />
                        )}
                        {item.label}
                      </div>
                    ))}
                  </div>
                  <p className="mt-4 text-[11px] leading-5 text-muted">
                    Status KYC dipakai sistem validasi otomatis. Organizer dengan KYC belum
                    terverifikasi akan membuat event berstatus Tertahan sampai admin memeriksa.
                  </p>
                </section>
              </div>
            </section>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
