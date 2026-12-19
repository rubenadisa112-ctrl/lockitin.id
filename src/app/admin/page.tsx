"use client";

import { useMemo, useState } from "react";
import {
  Check,
  CheckCircle2,
  ChevronDown,
  Clock3,
  HandCoins,
  ListChecks,
  ShieldAlert,
  ShieldCheck,
  Users,
  Wallet,
  X,
  XCircle,
} from "lucide-react";
import { AdminApplicationsPanel } from "@/components/admin-applications-panel";
import { useDemo } from "@/components/demo-provider";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { PLANS, getMrr } from "@/lib/plans";
import type { Organizer, PlanName, ReviewResult } from "@/lib/types";
import {
  REVIEW_RESULT_META,
  REVIEW_RESULT_ORDER,
  validateEvent,
} from "@/lib/validation";
import { cn, formatIDR } from "@/lib/utils";

const planStyles: Record<PlanName, string> = {
  Starter: "bg-subtle text-primary-strong",
  Pro: "bg-secondary text-accent",
  Business: "bg-primary text-on-primary",
};

const kycLabels: Record<Organizer["kycStatus"], string> = {
  verified: "Terverifikasi",
  pending: "Menunggu",
  unverified: "Belum KYC",
};

const kycStyles: Record<Organizer["kycStatus"], string> = {
  verified: "bg-secondary text-accent",
  pending: "bg-warning-soft text-warning-text",
  unverified: "bg-danger-soft text-danger-text",
};

type QueueFilter = "all" | ReviewResult;

export default function AdminPage() {
  const {
    events,
    organizers,
    plan,
    activeOrganizerId,
    approveEvent,
    rejectEvent,
    bulkApprove,
  } = useDemo();
  const [filter, setFilter] = useState<QueueFilter>("all");

  const resolvedOrganizers = useMemo(
    () =>
      organizers.map((organizer) =>
        organizer.id === activeOrganizerId
          ? { ...organizer, plan }
          : organizer,
      ),
    [activeOrganizerId, organizers, plan],
  );

  const organizerById = useMemo(
    () => new Map(resolvedOrganizers.map((organizer) => [organizer.id, organizer])),
    [resolvedOrganizers],
  );

  const liveEvents = useMemo(
    () => events.filter((event) => event.status === "live"),
    [events],
  );

  const paidSubscribers = resolvedOrganizers.filter(
    (organizer) => organizer.plan !== "Starter",
  );
  const starterSubscribers = resolvedOrganizers.length - paidSubscribers.length;
  const mrr = getMrr(resolvedOrganizers);
  const verifiedKyc = resolvedOrganizers.filter(
    (organizer) => organizer.kycStatus === "verified",
  ).length;

  const queue = useMemo(() => {
    return events
      .filter((event) => event.status === "review")
      .map((event) => {
        const organizer = organizerById.get(event.organizerId);
        const validation = validateEvent(event, events, organizer);
        return { event, organizer, validation };
      })
      .sort((first, second) => {
        const organizerA = first.organizer
          ? PLANS[first.organizer.plan].queuePriority
          : 99;
        const organizerB = second.organizer
          ? PLANS[second.organizer.plan].queuePriority
          : 99;
        if (organizerA !== organizerB) return organizerA - organizerB;
        const resultOrder =
          REVIEW_RESULT_ORDER[first.validation.result] -
          REVIEW_RESULT_ORDER[second.validation.result];
        if (resultOrder !== 0) return resultOrder;
        return first.event.date.localeCompare(second.event.date);
      });
  }, [events, organizerById]);

  const resultCounts = useMemo(() => {
    const counts: Record<ReviewResult, number> = {
      auto: 0,
      manual: 0,
      held: 0,
      risky: 0,
    };
    queue.forEach((item) => {
      counts[item.validation.result] += 1;
    });
    return counts;
  }, [queue]);

  const visibleQueue = useMemo(
    () =>
      queue.filter(
        (item) => filter === "all" || item.validation.result === filter,
      ),
    [filter, queue],
  );

  const autoApprovable = useMemo(
    () =>
      queue.filter(
        (item) =>
          item.validation.result === "auto" && item.validation.requiredPassed,
      ),
    [queue],
  );

  function handleReject(eventId: string) {
    rejectEvent(eventId);
  }

  function handleApprove(item: (typeof queue)[number]) {
    if (!item.validation.requiredPassed) return;
    approveEvent(item.event.id);
  }

  return (
    <>
      <SiteHeader variant="dashboard" />
      <main className="flex-1">
        <div className="mx-auto max-w-[1180px] px-5 pb-20 pt-9 sm:px-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-accent">
                Admin review · lockitin.id
              </p>
              <h1 className="mt-2 font-display text-[48px] leading-[0.92] tracking-[-0.03em] text-ink sm:text-[58px]">
                Jaga kualitas lockitin.
              </h1>
              <p className="mt-3 max-w-[620px] text-sm leading-6 text-muted">
                Review acara dengan validasi otomatis, pantau langganan organizer, dan pastikan
                acara berisiko atau belum memenuhi syarat tidak lolos ke publik.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex w-fit items-center gap-2 rounded-full border border-line bg-paper px-4 py-2 text-xs font-bold text-ink">
                <Clock3 className="h-3.5 w-3.5 text-accent" />
                {queue.length} acara menunggu review
              </span>
              <span className="inline-flex w-fit items-center gap-2 rounded-full bg-secondary px-4 py-2 text-xs font-bold text-accent">
                <Wallet className="h-3.5 w-3.5" />
                MRR {formatIDR(mrr)}
              </span>
            </div>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                label: "Langganan Pro dan Business",
                value: formatIDR(mrr),
                note: `${paidSubscribers.length} pelanggan berbayar · ${starterSubscribers} Starter`,
                icon: Wallet,
                accent: "bg-secondary text-accent",
              },
              {
                label: "Pelanggan berbayar",
                value: `${paidSubscribers.length}`,
                note: `${resolvedOrganizers.filter((item) => item.plan === "Business").length} Business · ${resolvedOrganizers.filter((item) => item.plan === "Pro").length} Pro`,
                icon: HandCoins,
                accent: "bg-warning-soft text-warning-text",
              },
              {
                label: "Event live",
                value: `${liveEvents.length}`,
                note: "Tayang di beranda dan bisa dibeli",
                icon: CheckCircle2,
                accent: "bg-subtle text-accent",
              },
              {
                label: "KYC terverifikasi",
                value: `${verifiedKyc}`,
                note: `${resolvedOrganizers.length - verifiedKyc} organizer masih menunggu KYC`,
                icon: ShieldCheck,
                accent: "bg-success-soft text-success-text",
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
                  <p className="mt-5 text-[28px] font-extrabold leading-none tracking-[-0.04em] text-ink xl:text-[32px]">
                    {stat.value}
                  </p>
                  <p className="mt-2 text-[11px] leading-5 text-muted">{stat.note}</p>
                </div>
              );
            })}
          </div>

          <AdminApplicationsPanel />

          <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
            <section className="min-w-0 rounded-[28px] border border-line bg-paper p-5 sm:p-6">
              <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-accent">
                    Antrean validasi
                  </p>
                  <h2 className="mt-1.5 font-display text-[34px] leading-none tracking-[-0.02em] text-ink">
                    Perlu keputusan
                  </h2>
                  <p className="mt-2 text-xs leading-5 text-muted">
                    Urutan: paket Business → Pro → Starter, lalu lolos otomatis → perlu cek
                    manual → tertahan → berisiko.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => bulkApprove(autoApprovable.map((item) => item.event.id))}
                  disabled={autoApprovable.length === 0}
                  className="inline-flex h-10 w-fit shrink-0 items-center gap-2 rounded-full bg-primary px-4 text-xs font-bold text-on-primary transition-all hover:-translate-y-0.5 hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0"
                >
                  <ListChecks className="h-4 w-4" />
                  Setujui semua lolos otomatis ({autoApprovable.length})
                </button>
              </div>

              <div className="no-scrollbar mt-5 flex gap-2 overflow-x-auto border-b border-line pb-4">
                <button
                  type="button"
                  onClick={() => setFilter("all")}
                  className={cn(
                    "shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-bold transition-colors",
                    filter === "all"
                      ? "border-primary bg-primary text-on-primary"
                      : "border-line bg-paper text-muted hover:bg-subtle",
                  )}
                >
                  Semua · {queue.length}
                </button>
                {(["auto", "manual", "held", "risky"] as ReviewResult[]).map(
                  (result) => (
                    <button
                      key={result}
                      type="button"
                      onClick={() => setFilter(result)}
                      className={cn(
                        "shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-bold transition-colors",
                        filter === result
                          ? "border-primary bg-primary text-on-primary"
                          : "border-line bg-paper text-muted hover:bg-subtle",
                      )}
                    >
                      {REVIEW_RESULT_META[result].shortLabel} ·{" "}
                      {resultCounts[result]}
                    </button>
                  ),
                )}
              </div>

              <div className="mt-5 space-y-3">
                {visibleQueue.length === 0 ? (
                  <div className="rounded-[22px] border border-dashed border-line bg-subtle px-5 py-12 text-center">
                    <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-success-soft text-success-text">
                      <CheckCircle2 className="h-5 w-5" />
                    </span>
                    <p className="mt-3 text-sm font-extrabold text-ink">
                      Tidak ada acara di filter ini.
                    </p>
                    <p className="mt-1 text-xs text-muted">
                      Pilih filter lain atau tunggu pengajuan berikutnya.
                    </p>
                  </div>
                ) : (
                  visibleQueue.map((item) => {
                    const { event, organizer, validation } = item;
                    const meta = REVIEW_RESULT_META[validation.result];
                    const itemPlan = organizer?.plan ?? "Starter";
                    const failed = validation.checks.filter((check) => !check.passed);
                    return (
                      <article
                        key={event.id}
                        className="rounded-[22px] border border-line bg-subtle/70 p-4 sm:p-5"
                      >
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={cn(
                                  "rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em]",
                                  planStyles[itemPlan],
                                )}
                              >
                                {itemPlan}
                              </span>
                              <span
                                className={cn(
                                  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold",
                                  meta.tone,
                                )}
                              >
                                <span
                                  className={cn(
                                    "h-1.5 w-1.5 rounded-full",
                                    meta.dot,
                                  )}
                                />
                                {meta.label}
                              </span>
                              <span className="text-[11px] font-semibold text-muted">
                                {event.category} · {event.area}
                              </span>
                            </div>
                            <h3 className="mt-2.5 text-[16px] font-extrabold leading-5 tracking-[-0.01em] text-ink">
                              {event.title}
                            </h3>
                            <p className="mt-1 text-xs font-semibold text-muted">
                              {organizer?.name ?? event.host.name} ·{" "}
                              {organizer?.handle ?? event.host.handle}
                            </p>
                            <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted">
                              <span>
                                {event.date.slice(0, 10)} · {event.endTime} WITA
                              </span>
                              <span>{event.capacity} kursi</span>
                              <span>
                                {event.price === 0
                                  ? "Gratis"
                                  : formatIDR(event.price)}
                              </span>
                              <span>{event.schedule}</span>
                            </div>
                            <p className="mt-2 line-clamp-2 text-xs leading-5 text-muted">
                              {event.description}
                            </p>
                          </div>

                          <div className="flex shrink-0 flex-wrap gap-2 sm:flex-col sm:items-stretch">
                            <button
                              type="button"
                              onClick={() => handleApprove(item)}
                              disabled={!validation.requiredPassed}
                              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full bg-primary px-3.5 text-xs font-bold text-on-primary transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:bg-primary-soft disabled:text-muted"
                              title={
                                validation.requiredPassed
                                  ? "Setujui dan tayangkan acara"
                                  : "Syarat wajib belum terpenuhi"
                              }
                            >
                              <Check className="h-3.5 w-3.5" />
                              Setujui
                            </button>
                            <button
                              type="button"
                              onClick={() => handleReject(event.id)}
                              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full border border-line bg-paper px-3.5 text-xs font-bold text-ink transition-colors hover:border-primary hover:text-accent"
                            >
                              <X className="h-3.5 w-3.5" />
                              Tolak
                            </button>
                            {validation.requiredPassed ? null : (
                              <span className="max-w-[170px] text-[10px] leading-4 text-muted">
                                Syarat wajib belum lengkap, tombol setujui dikunci.
                              </span>
                            )}
                          </div>
                        </div>

                        {!validation.requiredPassed ? (
                          <div className="mt-4 flex items-start gap-2 rounded-2xl bg-danger-soft px-3.5 py-2.5 text-[11px] font-semibold leading-5 text-danger-text">
                            <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                            Syarat wajib belum terpenuhi:{" "}
                            {validation.failedRequired.map((check) => check.name).join(", ")}.
                          </div>
                        ) : failed.length > 0 ? (
                          <div className="mt-4 flex items-start gap-2 rounded-2xl bg-warning-soft px-3.5 py-2.5 text-[11px] font-semibold leading-5 text-warning-text">
                            <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                            {failed.length} pemeriksaan tambahan belum lolos. Admin tetap bisa
                            menyetujui setelah menilai acara.
                          </div>
                        ) : null}

                        <details open={failed.length > 0} className="group mt-4">
                          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-xl bg-paper px-3.5 py-2.5 text-[11px] font-bold text-ink">
                            <span>
                              {validation.checks.length - failed.length}/
                              {validation.checks.length} pemeriksaan lolos
                            </span>
                            <ChevronDown className="h-3.5 w-3.5 text-muted transition-transform group-open:rotate-180" />
                          </summary>
                          <ul className="mt-2.5 grid gap-2 sm:grid-cols-2">
                            {validation.checks.map((check) => (
                              <li
                                key={check.key}
                                className={cn(
                                  "flex items-start gap-2 rounded-xl px-3 py-2.5 text-[11px] leading-5",
                                  check.passed
                                    ? "bg-secondary/40 text-ink/80"
                                    : "bg-danger-soft text-danger-text",
                                )}
                              >
                                {check.passed ? (
                                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
                                ) : (
                                  <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-danger-text" />
                                )}
                                <span>
                                  <span className="font-bold">{check.name}</span>
                                  {check.required ? " · wajib" : " · tambahan"}
                                  <span className="mt-0.5 block text-[10px] opacity-80">
                                    {check.detail}
                                  </span>
                                </span>
                              </li>
                            ))}
                          </ul>
                        </details>
                      </article>
                    );
                  })
                )}
              </div>
            </section>

            <div className="min-w-0 space-y-5">
              <section className="rounded-[28px] border border-line bg-inverse p-5 text-on-inverse sm:p-6">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-on-inverse/60">
                    Aturan validasi
                  </p>
                  <ListChecks className="h-4 w-4 text-on-inverse-accent" />
                </div>
                <h2 className="mt-3 font-display text-[34px] leading-none tracking-[-0.02em]">
                  Otomatis dulu, manusia terakhir.
                </h2>
                <div className="mt-5 space-y-3 text-xs leading-5">
                  <div className="rounded-2xl bg-on-inverse/8 p-3.5">
                    <p className="font-bold text-on-inverse-accent">Syarat wajib</p>
                    <p className="mt-1 text-on-inverse/65">
                      KYC terverifikasi, kapasitas 20–35 kursi, dan bebas kata penipuan.
                      Jika gagal, approve dikunci.
                    </p>
                  </div>
                  <div className="rounded-2xl bg-on-inverse/8 p-3.5">
                    <p className="font-bold text-on-inverse-accent">Pemeriksaan tambahan</p>
                    <p className="mt-1 text-on-inverse/65">
                      Judul ≥10 karakter, deskripsi ≥30 karakter, jadwal terisi, harga ≤Rp250
                      rb, dan bukan duplikat organizer.
                    </p>
                  </div>
                  <div className="rounded-2xl bg-on-inverse/8 p-3.5">
                    <p className="font-bold text-on-inverse">Urutan antrean</p>
                    <p className="mt-1 text-on-inverse/65">
                      Business → Pro → Starter; di dalam paket: lolos otomatis → manual →
                      tertahan → berisiko.
                    </p>
                  </div>
                </div>
                <p className="mt-5 text-[11px] leading-5 text-on-inverse/55">
                  KYC hanya bisa dibaca admin. Perubahan paket dilakukan dari dashboard
                  organizer untuk simulasi.
                </p>
              </section>

              <section className="rounded-[28px] border border-line bg-paper p-5 sm:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-accent">
                      KYC organizer
                    </p>
                    <h2 className="mt-1.5 text-lg font-extrabold text-ink">
                      Status verifikasi
                    </h2>
                  </div>
                  <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-secondary text-accent">
                    <ShieldCheck className="h-5 w-5" />
                  </span>
                </div>
                <div className="mt-4 space-y-3">
                  {(["verified", "pending", "unverified"] as const).map(
                    (status) => {
                      const count = resolvedOrganizers.filter(
                        (organizer) => organizer.kycStatus === status,
                      ).length;
                      return (
                        <div
                          key={status}
                          className="flex items-center justify-between rounded-2xl bg-subtle px-3.5 py-2.5"
                        >
                          <span className="text-xs font-semibold text-muted">
                            {kycLabels[status]}
                          </span>
                          <span
                            className={cn(
                              "rounded-full px-2.5 py-1 text-[11px] font-extrabold",
                              kycStyles[status],
                            )}
                          >
                            {count}
                          </span>
                        </div>
                      );
                    },
                  )}
                </div>
                <p className="mt-4 text-[11px] leading-5 text-muted">
                  Organizer dengan KYC belum terverifikasi akan membuat acara berstatus
                  Tertahan sampai diperiksa admin.
                </p>
              </section>
            </div>
          </div>

          <section className="mt-6 overflow-hidden rounded-[28px] border border-line bg-paper">
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line px-5 py-5 sm:px-6">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-accent">
                  Langganan organizer
                </p>
                <h2 className="mt-1.5 font-display text-[34px] leading-none tracking-[-0.02em] text-ink">
                  Paket & KYC
                </h2>
              </div>
              <span className="inline-flex items-center gap-2 rounded-full border border-line px-3.5 py-2 text-xs font-bold text-ink">
                <Users className="h-3.5 w-3.5 text-accent" />
                {resolvedOrganizers.length} organizer · {liveEvents.length} event live
              </span>
            </div>
            <div className="max-h-[420px] overflow-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="sticky top-0 z-10 bg-paper">
                  <tr className="border-b border-line text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
                    <th className="px-6 py-3.5">Organizer</th>
                    <th className="px-4 py-3.5">Paket</th>
                    <th className="px-4 py-3.5">KYC</th>
                    <th className="px-4 py-3.5">Event live</th>
                    <th className="px-6 py-3.5 text-right">Prioritas antrean</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {resolvedOrganizers.map((organizer) => {
                    const activeCount = liveEvents.filter(
                      (event) => event.organizerId === organizer.id,
                    ).length;
                    const priority = PLANS[organizer.plan].queuePriority;
                    return (
                      <tr
                        key={organizer.id}
                        className={cn(
                          "transition-colors hover:bg-subtle/70",
                          organizer.id === activeOrganizerId && "bg-secondary/25",
                        )}
                      >
                        <td className="px-6 py-3.5">
                          <p className="font-extrabold text-ink">
                            {organizer.name}
                          </p>
                          <p className="mt-0.5 text-[11px] text-muted">
                            {organizer.handle}
                            {organizer.id === activeOrganizerId
                              ? " · organizer demo aktif"
                              : ""}
                          </p>
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={cn(
                              "rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em]",
                              planStyles[organizer.plan],
                            )}
                          >
                            {organizer.plan}
                          </span>
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={cn(
                              "rounded-full px-2.5 py-1 text-[10px] font-bold",
                              kycStyles[organizer.kycStatus],
                            )}
                          >
                            {kycLabels[organizer.kycStatus]}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-xs font-bold text-ink">
                          {activeCount}
                        </td>
                        <td className="px-6 py-3.5 text-right text-xs font-semibold text-muted">
                          {priority === 1
                            ? "Utama"
                            : priority === 2
                              ? "Prioritas"
                              : "Standar"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
