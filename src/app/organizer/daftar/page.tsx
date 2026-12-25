"use client";

import Link from "next/link";
import { CheckCircle2, Clock3, ShieldCheck, Store, XCircle } from "lucide-react";
import { OrganizerApplyForm } from "@/components/organizer-apply-form";
import { DemoRoleGuard } from "@/components/demo-role-guard";
import { useDemo } from "@/components/demo-provider";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default function OrganizerRegisterPageRoute() {
  return (
    <DemoRoleGuard allowed={["user", "organizer", "admin"]}>
      <OrganizerRegisterPage />
    </DemoRoleGuard>
  );
}

function OrganizerRegisterPage() {
  const { user, applications } = useDemo();
  if (!user) return null;

  const myApplications = applications.filter(
    (application) => application.userId === user.id,
  );
  const pending = myApplications.find((application) => application.status === "pending");
  const latest = myApplications[0];

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <div className="mx-auto max-w-[1040px] px-5 pb-20 pt-10 sm:px-8">
          <div className="max-w-[680px]">
            <p className="lx-eyebrow text-muted">
              Untuk organizer
            </p>
            <h1 className="type-h1 mt-3 tracking-[-0.04em] text-ink">
              Bawa komunitasmu ke lockitin.
            </h1>
            <p className="type-support mt-5 max-w-[560px] text-muted">
              Ajukan komunitasmu untuk menjadi organizer. Setelah disetujui admin, kamu bisa
              membuat event, mengatur kapasitas dan tiket, memantau penjualan, serta melakukan
              check-in peserta.
            </p>
          </div>

          <div className="mt-9 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              {user.role !== "user" ? (
                <section className="rounded-[16px] border border-line bg-paper p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04)] sm:p-8">
                  <span className="flex h-12 w-12 items-center justify-center rounded-[12px] border border-line bg-subtle text-ink">
                    <ShieldCheck className="h-6 w-6" />
                  </span>
                  <h2 className="type-h3 mt-5 tracking-[-0.02em] text-ink">
                    Akun kamu sudah punya akses{" "}
                    {user.role === "admin" ? "admin" : "organizer"}.
                  </h2>
                  <p className="type-support mt-3 text-muted">
                    {user.role === "admin"
                      ? "Gunakan halaman admin untuk meninjau event dan pengajuan organizer."
                      : "Kamu tidak perlu mengajukan lagi. Buka dashboard untuk mulai membuat event."}
                  </p>
                  <Link
                    href={user.role === "admin" ? "/admin" : "/organizer"}
                    className="lx-btn lx-btn-primary mt-6 h-12 px-5"
                  >
                    Buka {user.role === "admin" ? "admin review" : "dashboard organizer"}
                  </Link>
                </section>
              ) : pending ? (
                <section className="rounded-[16px] border border-line bg-paper p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04)] sm:p-8">
                  <span className="flex h-12 w-12 items-center justify-center rounded-[12px] bg-warning-soft text-warning-text">
                    <Clock3 className="h-6 w-6" />
                  </span>
                  <p className="lx-eyebrow mt-5 text-muted">
                    Pengajuan sedang direview
                  </p>
                  <h2 className="type-h2 mt-2 tracking-[-0.02em] text-ink">
                    {pending.communityName} · {pending.handle}
                  </h2>
                  <p className="type-support mt-3 text-muted">
                    Admin akan meninjau pengajuanmu. Halaman ini akan berubah setelah keputusan
                    diberikan. Kamu belum bisa membuat event sampai disetujui.
                  </p>
                  <Link
                    href="/"
                    className="lx-btn mt-6 h-12 border border-line bg-paper px-5 text-ink hover:bg-subtle"
                  >
                    Kembali ke beranda
                  </Link>
                </section>
              ) : (
                <>
                  {latest?.status === "rejected" ? (
                    <div className="type-support mb-4 flex items-start gap-2 rounded-[10px] bg-danger-soft p-4 text-danger-text">
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      Pengajuan sebelumnya ditolak admin. Kamu boleh mengirim pengajuan baru
                      dengan data yang lebih lengkap.
                    </div>
                  ) : null}
                  <OrganizerApplyForm />
                </>
              )}
            </div>

            <aside className="space-y-4">
              <section className="rounded-[16px] border border-line bg-paper p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] sm:p-6">
                <p className="lx-eyebrow text-muted">
                  Alur persetujuan
                </p>
                <div className="mt-4 space-y-4">
                  {[
                    {
                      title: "Kirim data komunitas",
                      body: "Isi nama komunitas, handle, dan Instagram bila ada.",
                    },
                    {
                      title: "Admin meninjau",
                      body: "Admin memeriksa pengajuan sebelum memberi peran organizer.",
                    },
                    {
                      title: "Mulai buat event",
                      body: "Setelah disetujui, kamu bisa membuat event dan mengelola penjualan.",
                    },
                  ].map((item, index) => (
                    <div key={item.title} className="flex gap-3">
                      <span className="type-label flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-line bg-subtle tabular-nums text-ink">
                        {index + 1}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-ink">{item.title}</p>
                        <p className="type-support mt-0.5 text-muted">{item.body}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <p className="type-support mt-5 flex items-start gap-2 rounded-[10px] bg-subtle p-3.5 text-muted">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink" />
                  Peran tidak bisa diambil sendiri lewat formulir atau permintaan API. Hanya
                  persetujuan admin yang dapat mengubahnya.
                </p>
              </section>
              <div className="type-label flex items-center gap-2 rounded-[12px] border border-line bg-paper p-4 text-muted">
                <Store className="h-4 w-4 text-ink" />
                Masuk sebagai <span className="font-bold text-ink">{user.email}</span>
              </div>
            </aside>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
