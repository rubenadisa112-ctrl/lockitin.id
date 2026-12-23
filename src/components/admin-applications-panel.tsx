"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Clock3, ShieldCheck, XCircle } from "lucide-react";
import { useDemo } from "@/components/demo-provider";

export function AdminApplicationsPanel() {
  const router = useRouter();
  const { applications, organizers, showToast } = useDemo();
  const [busyId, setBusyId] = useState<string | null>(null);
  const pendingApplications = applications.filter((item) => item.status === "pending");
  const pendingKyc = organizers.filter(
    (organizer) => organizer.kycStatus !== "verified",
  );

  if (pendingApplications.length === 0 && pendingKyc.length === 0) return null;

  async function decideApplication(applicationId: string, approve: boolean) {
    setBusyId(applicationId);
    try {
      const response = await fetch("/api/admin/applications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ applicationId, approve }),
      });
      const data = (await response.json().catch(() => null)) as
        | { error?: string }
        | null;
      if (!response.ok) {
        showToast(data?.error ?? "Pengajuan gagal diproses.");
        return;
      }
      showToast(approve ? "Pengajuan organizer disetujui." : "Pengajuan organizer ditolak.");
      router.refresh();
    } catch {
      showToast("Pengajuan gagal diproses.");
    } finally {
      setBusyId(null);
    }
  }

  async function verifyOrganizer(organizerId: string) {
    setBusyId(organizerId);
    try {
      const response = await fetch("/api/admin/organizers", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ organizerId, status: "verified" }),
      });
      const data = (await response.json().catch(() => null)) as
        | { error?: string }
        | null;
      if (!response.ok) {
        showToast(data?.error ?? "KYC gagal diverifikasi.");
        return;
      }
      showToast("KYC organizer diverifikasi.");
      router.refresh();
    } catch {
      showToast("KYC gagal diverifikasi.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="mt-6 rounded-[16px] border border-line bg-paper p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="lx-eyebrow text-muted">
            Akses & organizer
          </p>
          <h2 className="type-h2 mt-1.5 tracking-[-0.035em] text-ink">
            Pengajuan dan verifikasi
          </h2>
        </div>
        <span className="type-label inline-flex items-center gap-1.5 rounded-full bg-subtle px-3 py-1.5 tabular-nums text-accent">
          <Clock3 className="h-3.5 w-3.5" />
          {pendingApplications.length} pengajuan · {pendingKyc.length} KYC
        </span>
      </div>

      {pendingApplications.length > 0 ? (
        <div className="mt-5 grid gap-3">
          {pendingApplications.map((application) => (
            <div
              key={application.id}
              className="flex flex-col gap-3 rounded-2xl border border-line bg-subtle/70 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-ink">
                  {application.communityName}{" "}
                  <span className="font-medium text-muted">{application.handle}</span>
                </p>
                <p className="mt-1 truncate type-label text-muted">
                  {application.instagram || "Tanpa Instagram"} · diajukan{" "}
                  {new Intl.DateTimeFormat("id-ID", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  }).format(new Date(application.createdAt))}
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                <button
                  type="button"
                  disabled={busyId === application.id}
                  onClick={() => decideApplication(application.id, true)}
                  className="type-action inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-4 text-on-primary transition-colors hover:bg-primary-hover disabled:opacity-50"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Setujui
                </button>
                <button
                  type="button"
                  disabled={busyId === application.id}
                  onClick={() => decideApplication(application.id, false)}
                  className="type-action inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-paper px-4 text-danger-text transition-colors hover:bg-danger-soft disabled:opacity-50"
                >
                  <XCircle className="h-3.5 w-3.5" />
                  Tolak
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {pendingKyc.length > 0 ? (
        <div className="mt-5">
          <p className="type-label text-ink">KYC menunggu verifikasi</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {pendingKyc.map((organizer) => (
              <div
                key={organizer.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-subtle/70 p-3.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">{organizer.name}</p>
                  <p className="mt-0.5 type-label text-muted">
                    {organizer.handle} · {organizer.kycStatus}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busyId === organizer.id}
                  onClick={() => verifyOrganizer(organizer.id)}
                  className="type-action inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-secondary px-3.5 text-accent transition-colors hover:bg-primary-soft disabled:opacity-50"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Verifikasi
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
