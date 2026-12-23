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
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-[14px] bg-danger-soft text-danger-text">
            <ShieldAlert className="h-8 w-8" />
          </span>
          <p className="lx-eyebrow mt-6 text-muted">
            403 · Akses dibatasi
          </p>
          <h1 className="type-h1 mt-3 tracking-[-0.04em] text-ink">
            Halaman ini bukan untuk peranmu.
          </h1>
          <p className="type-support mx-auto mt-4 max-w-[440px] text-muted">
            Akun kamu sudah masuk, tetapi hanya pemilik akses yang sesuai yang bisa membuka
            halaman ini. Kembali ke beranda atau buka ruang yang tersedia untukmu.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/"
              className="lx-btn lx-btn-primary h-12 px-5"
            >
              <ArrowLeft className="h-4 w-4" />
              Kembali ke beranda
            </Link>
            <Link
              href="/profil"
              className="lx-btn h-12 justify-center border border-line bg-paper px-5 text-ink hover:bg-subtle"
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
