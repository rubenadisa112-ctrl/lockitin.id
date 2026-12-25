"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  BarChart3,
  Bell,
  Check,
  CheckCircle2,
  Clock3,
  Download,
  Eye,
  LifeBuoy,
  Megaphone,
  Plus,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Target,
  Trash2,
  TrendingUp,
  Users,
  Wallet,
  PauseCircle,
  PlayCircle,
  ThumbsUp,
  ThumbsDown,
} from "lucide-react";
import { useDemo } from "@/components/demo-provider";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { interests as allInterests } from "@/lib/data";
import {
  BOOST,
  PLANS,
  SERVICE_FEE_PER_TICKET,
  formatPlanRate,
  getOrganizerNet,
  getPlanFee,
  getReach,
  planOrder,
} from "@/lib/plans";
import { getPayoutBreakdown, getPayoutSchedule } from "@/lib/payouts";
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

type Tab = "ringkasan" | "paket" | "agen";
type BoosterType = "highlight" | "banner";

export default function OrganizerPage() {
  const {
    events,
    tickets,
    plan,
    activeOrganizer,
    activeOrganizerId,
    highlightCredits,
    bannerCredits,
    changePlan,
    activateBooster,
    deleteEvent,
    showToast,
  } = useDemo();
  const [tab, setTab] = useState<Tab>("ringkasan");
  const [boosterEventId, setBoosterEventId] = useState("");
  const [boosterType, setBoosterType] = useState<BoosterType>("highlight");
  const [extraInterest, setExtraInterest] = useState<Interest | "">("");

  // Agent State (Fase A Demo)
  const [agentStopped, setAgentStopped] = useState<Record<string, boolean>>({});
  const [agentDrafts, setAgentDrafts] = useState<
    Array<{ id: string; eventTitle: string; content: string; recipientsCount: number; status: "pending" | "approved" | "rejected" }>
  >([
    {
      id: "DRAFT-1",
      eventTitle: "Sip & Paint in Ubud",
      content: "Halo kawan seni! Masih tersisa 4 kursi untuk Sip & Paint Sabtu ini di Ubud. Amankan kursimu sebelum kehabisan!",
      recipientsCount: 18,
      status: "pending",
    },
    {
      id: "DRAFT-2",
      eventTitle: "Morning Run & Coffee Sanur",
      content: "Ingat besok lari pagi jam 06.30 WITA di Pantai Sanur. Bawa botol minum sendiri ya!",
      recipientsCount: 25,
      status: "pending",
    },
  ]);

  function handleApproveDraft(id: string) {
    setAgentDrafts((prev) =>
      prev.map((d) => (d.id === id ? { ...d, status: "approved" } : d)),
    );
    showToast("Draf promosi disetujui & dijadwalkan untuk dikirim.");
  }

  function handleRejectDraft(id: string) {
    setAgentDrafts((prev) =>
      prev.map((d) => (d.id === id ? { ...d, status: "rejected" } : d)),
    );
    showToast("Draf promosi ditolak.");
  }

  function toggleAgent(eventId: string) {
    setAgentStopped((prev) => {
      const nextState = !prev[eventId];
      showToast(nextState ? "Agen dihentikan sementara untuk acara ini." : "Agen diaktifkan kembali.");
      return { ...prev, [eventId]: nextState };
    });
  }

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
  const payout = getPayoutSchedule(activeOrganizer.trustLevel);
  const payoutBreakdown = getPayoutBreakdown(netRevenue, activeOrganizer.trustLevel);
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

  function handleSendReminder() {
    if (!selectedPlan.autoReminders) {
      showToast("Pengingat otomatis tersedia di paket Pro dan Business.");
      return;
    }
    if (!selectedEvent) {
      showToast("Belum ada event live untuk diingatkan.");
      return;
    }
    showToast(
      `Pengingat simulasi dikirim ke ${selectedEvent.sold} peserta ${selectedEvent.title}.`,
    );
  }

  function handleExportReport() {
    if (!selectedPlan.reportExport) {
      showToast("Ekspor laporan tersedia di paket Business.");
      return;
    }
    if (liveEvents.length === 0) {
      showToast("Belum ada data event live untuk diekspor.");
      return;
    }
    const header = [
      "Event",
      "Tanggal",
      "Terjual",
      "Kapasitas",
      "GMV",
      "Komisi",
      "Payout bersih",
    ];
    const rows = liveEvents.map((event) => {
      const gross = event.price * event.sold;
      const fee = getPlanFee(event.price, plan) * event.sold;
      return [
        event.title,
        event.date,
        event.sold,
        event.capacity,
        gross,
        fee,
        gross - fee,
      ];
    });
    const csv = [header, ...rows]
      .map((row) =>
        row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(","),
      )
      .join("\n");
    const blob = new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `laporan-lockitin-${activeOrganizer.handle}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast(`Laporan CSV ${liveEvents.length} event live berhasil diunduh.`);
  }

  function handlePrioritySupport() {
    if (!selectedPlan.prioritySupport) {
      showToast("Bantuan prioritas tersedia untuk organizer Business.");
      return;
    }
    showToast(
      `Permintaan bantuan prioritas dari ${activeOrganizer.name} dikirim. Tim support akan menghubungi ${activeOrganizer.handle} (simulasi).`,
    );
  }

  return (
    <>
      <SiteHeader variant="dashboard" />
      <main className="flex-1">
        <div className="mx-auto max-w-[1180px] px-5 pb-20 pt-9 sm:px-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="lx-eyebrow text-muted">
                Dashboard organizer
              </p>
              <h1 className="type-h1 mt-3 tracking-[-0.04em] text-ink">
                Halo, {activeOrganizer.name}.
              </h1>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-primary px-3 py-1.5 type-label uppercase tracking-[0.12em] text-on-primary">
                  Paket {plan}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1.5 type-label uppercase tracking-[0.12em] text-accent">
                  <ShieldCheck className="h-3 w-3" />
                  KYC {activeOrganizer.kycStatus}
                </span>
                <span className="type-label text-muted">
                  {activeOrganizer.handle}
                </span>
              </div>
              <p className="type-support mt-3 max-w-[600px] tabular-nums text-muted">
                Semua kursi dan omzet dihitung real-time dari event live milikmu. Komisi paket
                dipotong dari nilai tiket sebelum payout; pembeli membayar biaya layanan flat
                {formatIDR(SERVICE_FEE_PER_TICKET)} per tiket berbayar. Jadwal pencairan sama
                untuk semua paket; persentase Tahap 1 H-2 mengikuti level kepercayaan (20–60%).
                Angka pencairan di layar ini adalah simulasi.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link
                href="/organizer/new"
                className="type-action inline-flex h-12 items-center gap-2 rounded-full bg-primary px-5 text-on-primary shadow-sm transition-all hover:-translate-y-0.5 hover:bg-primary-hover"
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
                className="type-action inline-flex h-12 items-center gap-2 rounded-full border border-line bg-paper px-5 text-ink transition-colors hover:bg-subtle"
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
                { id: "agen", label: "Agen Isi Kursi" },
              ] as Array<{ id: Tab; label: string }>
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={cn(
                  "type-action rounded-full px-4 py-2 transition-colors",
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
                    note: `${liveEvents.length} event live · sebelum komisi paket`,
                    icon: BarChart3,
                    accent: "bg-secondary text-accent",
                  },
                  {
                    label: "Payout organizer",
                    value: formatCompactIDR(netRevenue),
                    note: `Setelah komisi ${formatPlanRate(selectedPlan.rate)} sebesar ${formatCompactIDR(totalFee)}`,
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
                      className="rounded-[16px] border border-line bg-paper p-5"
                    >
                      <div className="flex items-center justify-between">
                        <p className="type-label uppercase tracking-[0.13em] text-muted">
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
                      <p className="font-body mt-5 text-[1.75rem] font-bold leading-[1.2] tracking-[-0.03em] tabular-nums text-ink">
                        {stat.value}
                      </p>
                      <p className="type-label mt-2 text-muted">{stat.note}</p>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 grid gap-5 lg:grid-cols-[1.35fr_0.65fr]">
                <section className="rounded-[16px] border border-line bg-paper p-5 sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="type-action flex items-center gap-2 text-ink">
                        <BarChart3 className="h-4 w-4 text-accent" />
                        Kinerja per event live
                      </p>
                      <p className="type-label mt-1 text-muted">
                        Omzet, komisi {plan}, dan estimasi payout bersih
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 type-label tabular-nums text-accent">
                      <TrendingUp className="h-3.5 w-3.5" />
                      {fillRate}% kursi terisi
                    </span>
                  </div>

                  <div className="mt-5 space-y-3">
                    {liveEvents.length === 0 ? (
                      <p className="type-support rounded-2xl bg-subtle px-4 py-6 text-center text-muted">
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
                                <p className="type-action text-ink">
                                  {event.title}
                                </p>
                                <p className="mt-1 type-label text-muted">
                                  {event.category} · {event.area} ·{" "}
                                  {formatEventDateShort(event.date)}
                                </p>
                              </div>
                              <div className="flex items-center gap-2">
                                {event.highlight ? (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2 py-1 type-label text-ink">
                                    <Sparkles className="h-3 w-3" />
                                    Sorotan
                                  </span>
                                ) : null}
                                {event.banner ? (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2 py-1 type-label text-on-primary">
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
                            <div className="type-label mt-3 grid gap-2 tabular-nums sm:grid-cols-4">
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
                                  Komisi {plan}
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
                    className="scroll-mt-28 rounded-[16px] border border-line bg-inverse p-5 text-on-inverse sm:p-6"
                  >
                    <div className="flex items-center justify-between">
                      <p className="lx-eyebrow text-on-inverse/60">
                        Estimasi payout
                      </p>
                      <span className="rounded-full bg-on-inverse/10 px-2.5 py-1 type-label text-on-inverse-accent">
                        {payout.label}
                      </span>
                    </div>
                    <p className="font-body mt-4 text-[1.75rem] font-bold leading-[1.2] tracking-[-0.03em] tabular-nums">
                      {formatIDR(payoutBreakdown.stage1)}
                    </p>
                    <p className="type-support mt-1.5 tabular-nums text-on-inverse/60">
                      Tahap 1 di {payout.stage1Timing} · {payout.stage1Percent}% dana bersih (
                      {payout.stage1Cap === null
                        ? "tanpa batas"
                        : `maks. ${formatIDR(payout.stage1Cap)}`}
                      ) dari total bersih {formatIDR(netRevenue)}
                    </p>

                    <div className="mt-6 space-y-4">
                      <div className="relative border-l border-on-inverse/20 pl-5">
                        <span className="absolute -left-[5px] top-1 h-2.5 w-2.5 rounded-full bg-on-inverse-accent" />
                        <p className="type-label uppercase tabular-nums tracking-[0.13em] text-on-inverse-accent">
                          {payout.stage1Timing} · Tahap 1 ({payout.stage1Percent}%)
                        </p>
                        <p className="mt-1 text-base font-bold tabular-nums">
                          {formatIDR(payoutBreakdown.stage1)}
                        </p>
                        <p className="type-support mt-1 text-on-inverse/60">
                          {payout.stage1Percent}% dana bersih yang sudah terkumpul, hanya untuk
                          organizer yang lolos KYC dan eventnya disetujui admin.{" "}
                          {payout.stage1Cap === null
                            ? "Level ini tanpa batas Tahap 1."
                            : `Plafon Level ${payout.level} dibatasi maksimal ${formatIDR(payout.stage1Cap)}.`}{" "}
                          {payoutBreakdown.capped
                            ? `Nilai ${payout.stage1Percent}% penuh ${formatIDR(payoutBreakdown.stage1Raw)} dibatasi batas Tahap 1.`
                            : ""}
                        </p>
                      </div>
                      <div className="relative border-l border-on-inverse/20 pl-5">
                        <span className="absolute -left-[5px] top-1 h-2.5 w-2.5 rounded-full bg-primary" />
                        <p className="type-label uppercase tracking-[0.13em] text-on-inverse-accent">
                          {payout.stage2Timing} · Tahap 2 (sisa dana bersih)
                        </p>
                        <p className="mt-1 text-base font-bold tabular-nums">
                          {formatIDR(payoutBreakdown.stage2)}
                        </p>
                        <p className="type-support mt-1 text-on-inverse/60">
                          Seluruh sisa dana bersih setelah check-in QR tercatat dan tidak ada
                          sengketa terbuka. Tiket yang terjual setelah H-2 masuk ke tahap ini.
                        </p>
                      </div>
                    </div>

                    <div className="type-support mt-6 space-y-2 rounded-2xl bg-on-inverse/8 p-3.5 tabular-nums text-on-inverse/70">
                      <p>
                        <span className="font-bold text-on-inverse">Catatan:</span>{" "}
                        {payout.timingNote}
                      </p>
                      <p>{payout.disputeNote}</p>
                      <p>
                        {payout.scheduleNote} Langganan tidak mengubah jadwal pencairan,
                        persentase pencairan, atau level kepercayaan. Angka di atas simulasi
                        demo.
                      </p>
                    </div>
                  </section>

                  <section className="rounded-[16px] border border-line bg-paper p-5 sm:p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="lx-eyebrow text-muted">
                          Check-in
                        </p>
                        <h2 className="type-h3 mt-1.5 text-ink">
                          Kehadiran peserta
                        </h2>
                      </div>
                      <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-subtle text-accent">
                        <ScanLine className="h-5 w-5" />
                      </span>
                    </div>
                    <p className="font-body mt-4 text-[1.75rem] font-bold leading-[1.2] tracking-[-0.03em] tabular-nums text-ink">
                      {avgCheckIn > 0 ? `${avgCheckIn}%` : "—"}
                    </p>
                    <p className="type-label mt-2 text-muted">
                      Rata-rata check-in dari event live yang sudah berjalan.
                    </p>
                    <Link
                      href="/check-in"
                      className="type-action mt-5 inline-flex h-10 items-center gap-2 rounded-full bg-primary px-4 text-on-primary transition-colors hover:bg-primary-hover"
                    >
                      <ScanLine className="h-4 w-4" />
                      Buka scanner check-in
                    </Link>
                  </section>
                </div>
              </div>

              <section className="mt-6 grid gap-4 md:grid-cols-3">
                {(
                  [
                    {
                      id: "reminder",
                      icon: Bell,
                      title: "Pengingat peserta",
                      included: selectedPlan.autoReminders,
                      includedLabel: "Termasuk Pro & Business",
                      lockedNote: "Tersedia mulai paket Pro.",
                      readyNote: "Kirim pengingat simulasi ke peserta event live pilihanmu.",
                      actionLabel: "Kirim pengingat",
                      activeLabel: "Aktif",
                      onClick: handleSendReminder,
                    },
                    {
                      id: "export",
                      icon: Download,
                      title: "Ekspor laporan",
                      included: selectedPlan.reportExport,
                      includedLabel: "Termasuk Business",
                      lockedNote: "Tersedia di paket Business.",
                      readyNote: "Unduh rekap penjualan dan payout event live dalam format CSV.",
                      actionLabel: "Unduh CSV",
                      activeLabel: "Aktif",
                      onClick: handleExportReport,
                    },
                    {
                      id: "support",
                      icon: LifeBuoy,
                      title: "Bantuan prioritas",
                      included: selectedPlan.prioritySupport,
                      includedLabel: "Termasuk Business",
                      lockedNote: "Tersedia di paket Business.",
                      readyNote: "Minta bantuan tim support prioritas untuk kebutuhan acaramu.",
                      actionLabel: "Hubungi support",
                      activeLabel: "Prioritas",
                      onClick: handlePrioritySupport,
                    },
                  ] as const
                ).map((feature) => {
                  const Icon = feature.icon;
                  return (
                    <div
                      key={feature.id}
                      className="flex flex-col rounded-[16px] border border-line bg-paper p-5 sm:p-6"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span
                          className={cn(
                            "flex h-10 w-10 items-center justify-center rounded-2xl",
                            feature.included
                              ? "bg-secondary text-accent"
                              : "bg-subtle text-muted",
                          )}
                        >
                          <Icon className="h-5 w-5" />
                        </span>
                        <span
                          className={cn(
                            "rounded-full px-2.5 py-1 type-label uppercase tracking-[0.1em]",
                            feature.included
                              ? "bg-secondary text-accent"
                              : "bg-subtle text-muted",
                          )}
                        >
                          {feature.included ? feature.activeLabel : "Terkunci"}
                        </span>
                      </div>
                      <h3 className="type-h3 mt-4 tracking-[-0.01em] text-ink">
                        {feature.title}
                      </h3>
                      <p className="type-support mt-1.5 flex-1 text-muted">
                        {feature.included ? feature.readyNote : feature.lockedNote}
                      </p>
                      <p className="type-label mt-3 uppercase tracking-[0.12em] text-accent">
                        {feature.includedLabel}
                      </p>
                      <button
                        type="button"
                        onClick={feature.onClick}
                        className={cn(
                          "type-action mt-3 inline-flex h-10 items-center justify-center gap-2 rounded-full transition-colors",
                          feature.included
                            ? "bg-primary text-on-primary hover:bg-primary-hover"
                            : "border border-line bg-subtle text-muted hover:text-ink",
                        )}
                      >
                        {feature.included ? feature.actionLabel : "Upgrade untuk akses"}
                      </button>
                    </div>
                  );
                })}
              </section>

              <section className="mt-6 overflow-hidden rounded-[16px] border border-line bg-paper">
                <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line px-5 py-5 sm:px-6">
                  <div>
                    <p className="lx-eyebrow text-muted">
                      Event kamu
                    </p>
                    <h2 className="type-h2 mt-1.5 tracking-[-0.035em] text-ink">
                      Semua acara
                    </h2>
                  </div>
                  <Link
                    href="/organizer/new"
                    className="type-action inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-2 text-ink transition-colors hover:bg-subtle"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Tambah event
                  </Link>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[820px] text-left text-sm tabular-nums">
                    <thead>
                      <tr className="border-b border-line type-label uppercase tracking-[0.12em] text-muted">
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
                            <p className="mt-1 type-label text-muted">
                              {event.category} · {event.area}
                            </p>
                          </td>
                          <td className="px-4 py-4 text-sm text-muted">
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
                                "inline-flex rounded-full px-2.5 py-1 type-label uppercase tracking-[0.08em]",
                                statusStyles[event.status],
                              )}
                            >
                              {statusLabels[event.status]}
                            </span>
                          </td>
                          <td className="px-4 py-4 text-sm text-muted">
                            {event.checkInRate > 0 ? `${event.checkInRate}%` : "—"}
                          </td>
                          <td className="px-6 py-4 text-right flex items-center justify-end gap-2">
                              {event.status === "live" ? (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => deleteEvent(event.id)}
                                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-line text-danger-text transition-colors hover:bg-danger-soft"
                                    aria-label={`Hapus ${event.title}`}
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                  <Link
                                    href={`/events/${event.slug}`}
                                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-line text-ink transition-colors hover:bg-subtle"
                                    aria-label={`Lihat ${event.title}`}
                                  >
                                    <Eye className="h-3.5 w-3.5" />
                                  </Link>
                                </>
                              ) : event.status === "review" ? (
                                <Link
                                  href="/admin"
                                  className="type-action inline-flex items-center gap-1 text-accent underline underline-offset-4"
                                >
                                  Cek review
                                  <ArrowUpRight className="h-3 w-3" />
                                </Link>
                              ) : (
                                <span className="type-label text-muted">—</span>
                              )}
                            </td>
                        </tr>
                      ))}
                     </tbody>
                   </table>
                  </div>
                </section>

                <section className="mt-8 rounded-[16px] border border-line bg-paper overflow-hidden">
                  <div className="px-5 py-5 border-b border-line bg-subtle/30">
                    <h2 className="type-h3 tracking-[-0.02em] text-ink">
                      Daftar peserta (tiket terjual)
                    </h2>
                    <p className="type-label mt-1 text-muted">
                      Data peserta dari semua acara live milikmu.
                    </p>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[820px] text-left text-sm tabular-nums">
                      <thead>
                        <tr className="border-b border-line type-label uppercase tracking-[0.12em] text-muted">
                          <th className="px-6 py-3.5">Peserta</th>
                          <th className="px-4 py-3.5">Event</th>
                          <th className="px-4 py-3.5">WhatsApp</th>
                          <th className="px-4 py-3.5">Check-in</th>
                          <th className="px-6 py-3.5 text-right">Kode</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-line">
                        {(() => {
                          const organizerEventIds = new Set(organizerEvents.map(e => e.id));
                          const organizerTickets = tickets.filter(t => organizerEventIds.has(t.eventId));
                          
                          if (organizerTickets.length === 0) {
                            return (
                              <tr>
                                <td colSpan={5} className="px-6 py-10 text-center text-muted">
                                  Belum ada tiket terjual untuk acara milikmu.
                                </td>
                              </tr>
                            );
                          }

                          return organizerTickets.map((ticket) => {
                            const event = events.find(e => e.id === ticket.eventId);
                            return (
                              <tr key={ticket.id} className="transition-colors hover:bg-subtle/70">
                                <td className="px-6 py-4">
                                  <p className="font-bold text-ink">{ticket.attendeeName}</p>
                                  <p className="type-label text-muted">{ticket.attendeeEmail}</p>
                                </td>
                                <td className="px-4 py-4 text-muted">
                                  {event?.title || "Event dihapus"}
                                </td>
                                <td className="px-4 py-4 text-muted tabular-nums">
                                  {ticket.attendeePhone || "—"}
                                </td>
                                <td className="px-4 py-4">
                                  {ticket.checkedInAt ? (
                                    <span className="inline-flex items-center gap-1 text-success-text font-bold">
                                      <CheckCircle2 className="h-3.5 w-3.5" />
                                      Sudah
                                    </span>
                                  ) : (
                                    <span className="text-muted italic">Belum</span>
                                  )}
                                </td>
                                <td className="px-6 py-4 text-right font-mono text-xs text-muted">
                                  {ticket.ticketCode}
                                </td>
                              </tr>
                            );
                          });
                        })()}
                      </tbody>
                    </table>
                  </div>
                </section>
              </>
           ) : tab === "agen" ? (
             <section id="agen" className="scroll-mt-24 pt-6 space-y-6">
               <div>
                 <p className="lx-eyebrow text-muted">Agen Isi Kursi</p>
                 <h2 className="type-h2 mt-2 tracking-[-0.04em] text-ink">
                   Draf & mandat agen
                 </h2>
                 <p className="type-support mt-3 text-muted">
                   Setujui draf promosi atau kelola mandat agen untuk setiap acara live-mu.
                 </p>
               </div>

               <div className="grid gap-6 lg:grid-cols-2">
                 <section className="rounded-[16px] border border-line bg-paper p-6">
                   <h3 className="type-h3 text-ink">Kotak persetujuan draf</h3>
                   <div className="mt-4 space-y-3">
                     {agentDrafts.length === 0 ? (
                       <p className="type-support text-muted">Tidak ada draf baru.</p>
                    ) : (
                      agentDrafts.map((draft) => (
                        <div key={draft.id} className="rounded-2xl border border-line bg-subtle/70 p-4">
                          <p className="type-action text-ink">{draft.eventTitle}</p>
                          <p className="mt-2 type-body text-muted">{draft.content}</p>
                          <div className="mt-3 flex items-center justify-between">
                            <span className="type-support text-muted">{draft.recipientsCount} penerima</span>
                            <div className="flex gap-2">
                              {draft.status === "pending" ? (
                                <>
                                  <button onClick={() => handleRejectDraft(draft.id)} className="rounded-full bg-danger-soft p-2 text-danger-text"><ThumbsDown size={16} /></button>
                                  <button onClick={() => handleApproveDraft(draft.id)} className="rounded-full bg-secondary p-2 text-accent"><ThumbsUp size={16} /></button>
                                </>
                              ) : (
                                <span className="type-label uppercase text-muted">{draft.status}</span>
                              )}
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </section>

                <section className="rounded-[16px] border border-line bg-paper p-6">
                  <h3 className="type-h3 text-ink">Mandat acara</h3>
                  <div className="mt-4 space-y-3">
                    {liveEvents.map((event) => (
                      <div key={event.id} className="flex items-center justify-between rounded-2xl border border-line bg-subtle/70 p-4">
                        <span className="type-action text-ink">{event.title}</span>
                        <button onClick={() => toggleAgent(event.id)} className={cn("inline-flex items-center gap-2 rounded-full px-3 py-1 type-label", agentStopped[event.id] ? "bg-warning-soft text-warning-text" : "bg-secondary text-accent")}>
                          {agentStopped[event.id] ? <><PauseCircle size={16} /> Dihentikan</> : <><PlayCircle size={16} /> Aktif</>}
                        </button>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            </section>
          ) : (
            <section id="paket" className="scroll-mt-24 pt-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="lx-eyebrow text-muted">
                    Langganan organizer
                  </p>
                  <h2 className="type-h2 mt-2 tracking-[-0.04em] text-ink">
                    Pilih paket sesuai skala acaramu.
                  </h2>
                  <p className="type-support mt-3 max-w-[620px] tabular-nums text-muted">
                    Komisi dipotong dari harga tiket organizer. Pembeli membayar harga tiket
                    ditambah biaya layanan flat {formatIDR(SERVICE_FEE_PER_TICKET)} per tiket
                    berbayar; event gratis dan tiket refund bebas biaya. Paket tidak mengubah
                    jadwal pencairan, persentase pencairan, atau level kepercayaan. Pengingat
                    peserta termasuk Pro ke atas; ekspor laporan dan bantuan prioritas khusus
                    Business. Perpindahan paket di demo ini langsung aktif di memori.
                  </p>
                </div>
                <span className="type-label inline-flex w-fit items-center gap-2 rounded-full border border-line bg-paper px-4 py-2 tabular-nums text-ink">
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
                        "flex flex-col rounded-[16px] border p-5 sm:p-6",
                        current
                          ? "border-primary bg-inverse text-on-inverse shadow-[0_28px_65px_-40px_rgba(0,0,0,0.55)]"
                          : "border-line bg-paper text-ink",
                      )}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p
                            className={cn(
                              "type-label uppercase tracking-[0.14em]",
                              current ? "text-on-inverse-accent" : "text-accent",
                            )}
                          >
                            {name}
                          </p>
                          <p
                            className={cn(
                              "font-body mt-2 text-[1.75rem] font-bold leading-[1.2] tracking-[-0.03em] tabular-nums",
                              current ? "text-on-inverse" : "text-ink",
                            )}
                          >
                            {item.price === 0 ? "Gratis" : formatIDR(item.price)}
                          </p>
                          <p
                            className={cn(
                              "type-label mt-1",
                              current ? "text-on-inverse/55" : "text-muted",
                            )}
                          >
                            {item.price === 0 ? "selamanya" : "per bulan"}
                          </p>
                        </div>
                        {current ? (
                          <span className="rounded-full bg-primary-soft px-2.5 py-1 type-label uppercase tracking-[0.1em] text-ink">
                            Aktif
                          </span>
                        ) : null}
                      </div>

                      <p
                        className={cn(
                          "type-support mt-4",
                          current ? "text-on-inverse/70" : "text-muted",
                        )}
                      >
                        {item.tagline}
                      </p>

                      <div
                        className={cn(
                          "type-label mt-5 grid grid-cols-2 gap-2 rounded-2xl p-3.5 tabular-nums",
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
                            Komisi tiket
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
                            Biaya layanan
                          </p>
                          <p className="mt-1 text-sm font-extrabold">
                            {formatIDR(SERVICE_FEE_PER_TICKET)}/tiket
                          </p>
                        </div>
                      </div>

                      <ul className="mt-5 flex-1 space-y-2.5">
                        {item.features.map((feature) => (
                          <li
                            key={feature}
                            className={cn(
                              "type-support flex items-start gap-2",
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
                          "type-support mt-5 tabular-nums",
                          current ? "text-on-inverse/55" : "text-muted",
                        )}
                      >
                        Contoh tiket {formatIDR(100000)} → komisi{" "}
                        {formatIDR(getPlanFee(100000, name))}, pembeli bayar{" "}
                        {formatIDR(100000 + SERVICE_FEE_PER_TICKET)}
                      </p>

                      <button
                        type="button"
                        disabled={current}
                        onClick={() => changePlan(name as PlanName)}
                        className={cn(
                          "type-action mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-2xl transition-all",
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
                <section className="rounded-[16px] border border-line bg-paper p-5 sm:p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="lx-eyebrow text-muted">
                        Kuota booster bulan ini
                      </p>
                      <h3 className="type-h3 mt-2 tracking-[-0.02em] text-ink">
                        Atur sorotan & banner
                      </h3>
                    </div>
                    <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary-soft text-accent">
                      <Sparkles className="h-5 w-5" />
                    </span>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <div className="rounded-2xl bg-subtle p-4">
                      <p className="type-label uppercase tracking-[0.12em] text-muted">
                        Highlight tersisa
                      </p>
                      <p className="font-body mt-1 text-[1.75rem] font-bold leading-[1.2] tracking-[-0.03em] tabular-nums text-ink">
                        {highlightCredits}
                      </p>
                      <p className="type-label mt-1 tabular-nums text-muted">
                        Harga {formatIDR(BOOST.highlight)}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-subtle p-4">
                      <p className="type-label uppercase tracking-[0.12em] text-muted">
                        Banner tersisa
                      </p>
                      <p className="font-body mt-1 text-[1.75rem] font-bold leading-[1.2] tracking-[-0.03em] tabular-nums text-ink">
                        {bannerCredits}
                      </p>
                      <p className="type-label mt-1 tabular-nums text-muted">
                        Harga {formatIDR(BOOST.banner)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 space-y-3">
                    <label className="block">
                      <span className="type-label text-ink">Pilih acara live</span>
                      <select
                        value={selectedEvent?.id ?? ""}
                        onChange={(event) => setBoosterEventId(event.target.value)}
                        className="mt-2 h-12 w-full rounded-2xl border border-field-border bg-field px-4 text-base font-medium text-ink outline-none focus:border-primary"
                      >
                        {liveEvents.map((event) => (
                          <option key={event.id} value={event.id}>
                            {event.title}
                          </option>
                        ))}
                      </select>
                    </label>
                    <div>
                      <p className="type-label text-ink">Jenis booster</p>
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
                                "type-action inline-flex h-11 items-center justify-center gap-2 rounded-xl border transition-colors",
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
                        <span className="type-label flex items-center gap-1.5 text-ink">
                          <Target className="h-3.5 w-3.5 text-accent" />
                          Target minat tambahan (Business)
                        </span>
                        <select
                          value={extraInterest}
                          onChange={(event) =>
                            setExtraInterest(event.target.value as Interest | "")
                          }
                          className="mt-2 h-12 w-full rounded-2xl border border-field-border bg-field px-4 text-base font-medium text-ink outline-none focus:border-primary"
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
                      <p className="type-support rounded-2xl bg-subtle p-3.5 tabular-nums text-accent">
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
                    disabled={plan === "Gratis" || !selectedEvent || alreadyBoosted}
                    className="type-action mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-primary px-5 text-on-primary transition-all hover:-translate-y-0.5 hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
                  >
                    {plan === "Gratis"
                      ? "Upgrade paket dulu untuk pasang iklan"
                      : alreadyBoosted
                        ? `${boosterType === "highlight" ? "Highlight" : "Banner"} sudah aktif`
                        : `Aktifkan ${boosterType === "highlight" ? "Highlight" : "Banner"} · ${
                            boosterFree ? "Gratis (pakai kuota)" : formatIDR(boosterPrice)
                          }`}
                  </button>
                  {plan === "Gratis" ? (
                    <p className="type-support mt-3 tabular-nums text-muted">
                      Paket Gratis tidak memiliki booster. Naik ke Pro atau Business untuk
                      menyorot acara atau memasang banner promosi.
                    </p>
                  ) : (
                    <p className="type-support mt-3 tabular-nums text-muted">
                      Booster pertama memakai kuota gratis paket. Setelah kuota habis, biaya
                      demo {formatIDR(BOOST.highlight)} untuk highlight atau{" "}
                      {formatIDR(BOOST.banner)} untuk banner disimulasikan.
                    </p>
                  )}
                </section>

                <section
                  id="kyc"
                  className="scroll-mt-28 rounded-[16px] border border-line bg-paper p-5 sm:p-6"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="lx-eyebrow text-muted">
                        KYC & kepercayaan
                      </p>
                      <h2 className="type-h3 mt-1.5 tracking-[-0.02em] text-ink">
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
                  <div className="mt-5 rounded-2xl border border-line bg-subtle p-4">
                    <div className="flex items-center justify-between gap-2">
                      <p className="type-label text-ink">
                        {payout.label}
                      </p>
                      <span className="rounded-full bg-secondary px-2.5 py-1 type-label uppercase tracking-[0.1em] text-accent">
                        Level {activeOrganizer.trustLevel}
                      </span>
                    </div>
                    <p className="type-support mt-2 tabular-nums text-muted">
                      Syarat: {payout.requirement}. Tahap 1 H-2 {payout.stage1Percent}% dana
                      bersih,{" "}
                      {payout.stage1Cap === null
                        ? "tanpa batas"
                        : `maks. ${formatIDR(payout.stage1Cap)}`}
                      . Tahap 2 H+2 setelah check-in QR dan tanpa sengketa terbuka.
                    </p>
                    <p className="type-support mt-2 text-accent">
                      Langganan tidak membeli kepercayaan. Level diatur admin berdasarkan
                      riwayat event, check-in, rating, dan sengketa.
                    </p>
                  </div>
                  <p className="type-support mt-4 text-muted">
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
