import Link from "next/link";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export function ForbiddenView() {
  return (
    <>
      <SiteHeader />
      <main className="flex flex-1 items-center justify-center px-5 py-20">
        <div className="max-w-[520px] text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-danger-soft text-danger-text">
            <ShieldAlert className="h-8 w-8" />
          </span>
          <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.16em] text-accent">
            403 · Akses dibatasi
          </p>
          <h1 className="mt-2 font-display text-[46px] leading-[0.94] tracking-[-0.03em] text-ink sm:text-[56px]">
            Halaman ini bukan untuk peranmu.
          </h1>
          <p className="mx-auto mt-4 max-w-[440px] text-sm leading-7 text-muted">
            Akun kamu sudah masuk, tetapi hanya pemilik akses yang sesuai yang bisa membuka
            halaman ini. Kembali ke beranda atau buka ruang yang tersedia untukmu.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-bold text-on-primary transition-all hover:-translate-y-0.5 hover:bg-primary-hover"
            >
              <ArrowLeft className="h-4 w-4" />
              Kembali ke beranda
            </Link>
            <Link
              href="/profil"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-line bg-paper px-5 text-sm font-bold text-ink transition-colors hover:bg-subtle"
            >
              Buka profil saya
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
