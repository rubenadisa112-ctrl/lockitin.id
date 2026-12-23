import Link from "next/link";
import { ArrowLeft, MapPin } from "lucide-react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="flex flex-1 items-center justify-center px-5 py-20">
        <div className="max-w-[520px] text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-[12px] bg-subtle text-ink">
            <MapPin className="h-6 w-6" />
          </span>
          <p className="lx-eyebrow mt-6 text-muted">
            404 · Nyasar sedikit
          </p>
          <h1 className="type-h1 mt-3 tracking-[-0.04em] text-ink">
            Halaman ini tidak ada di peta.
          </h1>
          <p className="type-support mx-auto mt-3 max-w-[420px] text-muted">
            Mungkin event sudah selesai, link-nya salah ketik, atau kursinya sudah berpindah ke
            halaman lain.
          </p>
          <Link
            href="/"
            className="lx-btn lx-btn-primary mt-7 h-12 px-5"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke beranda
          </Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
