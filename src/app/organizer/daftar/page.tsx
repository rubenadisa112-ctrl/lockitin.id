import Link from "next/link";
import { CheckCircle2, Clock3, ShieldCheck, Store, XCircle } from "lucide-react";
import { OrganizerApplyForm } from "@/components/organizer-apply-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getSession } from "@/lib/auth";
import { getMyOrganizerApplications } from "@/lib/db";
import { redirect } from "next/navigation";

export default async function OrganizerRegisterPage() {
  const session = await getSession();
  if (!session) redirect("/masuk?next=%2Forganizer%2Fdaftar");

  const applications =
    session.user.role === "user"
      ? await getMyOrganizerApplications(session.user.id)
      : [];
  const pending = applications.find((application) => application.status === "pending");
  const latest = applications[0];

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <div className="mx-auto max-w-[1040px] px-5 pb-20 pt-10 sm:px-8">
          <div className="max-w-[680px]">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-accent">
              Untuk organizer
            </p>
            <h1 className="mt-3 font-display text-[48px] leading-[0.92] tracking-[-0.03em] text-ink sm:text-[62px]">
              Bawa komunitasmu ke lockitin.
            </h1>
            <p className="mt-5 max-w-[560px] text-sm leading-7 text-muted">
              Ajukan komunitasmu untuk menjadi organizer. Setelah disetujui admin, kamu bisa
              membuat event, mengatur kapasitas dan tiket, memantau penjualan, serta melakukan
              check-in peserta.
            </p>
          </div>

          <div className="mt-9 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              {session.user.role !== "user" ? (
                <section className="rounded-[28px] border border-line bg-paper p-6 sm:p-8">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary text-accent">
                    <ShieldCheck className="h-6 w-6" />
                  </span>
                  <h2 className="mt-5 text-xl font-extrabold text-ink">
                    Akun kamu sudah punya akses{" "}
                    {session.user.role === "admin" ? "admin" : "organizer"}.
                  </h2>
                  <p className="mt-3 text-sm leading-7 text-muted">
                    {session.user.role === "admin"
                      ? "Gunakan halaman admin untuk meninjau event dan pengajuan organizer."
                      : "Kamu tidak perlu mengajukan lagi. Buka dashboard untuk mulai membuat event."}
                  </p>
                  <Link
                    href={session.user.role === "admin" ? "/admin" : "/organizer"}
                    className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-primary px-5 text-sm font-bold text-on-primary transition-colors hover:bg-primary-hover"
                  >
                    Buka {session.user.role === "admin" ? "admin review" : "dashboard organizer"}
                  </Link>
                </section>
              ) : pending ? (
                <section className="rounded-[28px] border border-line bg-paper p-6 sm:p-8">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-warning-soft text-warning-text">
                    <Clock3 className="h-6 w-6" />
                  </span>
                  <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.14em] text-accent">
                    Pengajuan sedang direview
                  </p>
                  <h2 className="mt-2 text-2xl font-extrabold tracking-[-0.02em] text-ink">
                    {pending.communityName} · {pending.handle}
                  </h2>
                  <p className="mt-3 text-sm leading-7 text-muted">
                    Admin akan meninjau pengajuanmu. Halaman ini akan berubah setelah keputusan
                    diberikan. Kamu belum bisa membuat event sampai disetujui.
                  </p>
                  <Link
                    href="/"
                    className="mt-6 inline-flex h-12 items-center rounded-full border border-line bg-paper px-5 text-sm font-bold text-ink hover:bg-subtle"
                  >
                    Kembali ke beranda
                  </Link>
                </section>
              ) : (
                <>
                  {latest?.status === "rejected" ? (
                    <div className="mb-4 flex items-start gap-2 rounded-2xl bg-danger-soft p-4 text-xs leading-5 text-danger-text">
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
              <section className="rounded-[28px] border border-line bg-paper p-5 sm:p-6">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-accent">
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
                      body: "Setelah disetujui, event baru masuk antrean review sebelum tayang.",
                    },
                  ].map((item, index) => (
                    <div key={item.title} className="flex gap-3">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-secondary text-[11px] font-extrabold text-accent">
                        {index + 1}
                      </span>
                      <div>
                        <p className="text-sm font-extrabold text-ink">{item.title}</p>
                        <p className="mt-0.5 text-xs leading-5 text-muted">{item.body}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <p className="mt-5 flex items-start gap-2 rounded-2xl bg-subtle p-3.5 text-[11px] leading-5 text-muted">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
                  Peran tidak bisa diambil sendiri lewat formulir atau permintaan API. Hanya
                  persetujuan admin yang dapat mengubahnya.
                </p>
              </section>
              <div className="flex items-center gap-2 rounded-2xl border border-line bg-paper p-4 text-xs font-semibold text-muted">
                <Store className="h-4 w-4 text-accent" />
                Masuk sebagai <span className="font-bold text-ink">{session.user.email}</span>
              </div>
            </aside>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
