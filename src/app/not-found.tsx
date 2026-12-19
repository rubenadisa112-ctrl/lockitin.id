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
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-subtle text-accent">
            <MapPin className="h-6 w-6" />
          </span>
          <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.16em] text-accent">
            404 · Nyasar sedikit
          </p>
          <h1 className="mt-2 font-display text-[48px] leading-[0.94] tracking-[-0.03em] text-ink sm:text-[58px]">
            Halaman ini tidak ada di peta.
          </h1>
          <p className="mx-auto mt-3 max-w-[420px] text-sm leading-6 text-muted">
            Mungkin event sudah selesai, link-nya salah ketik, atau kursinya sudah berpindah ke
            halaman lain.
          </p>
          <Link
            href="/"
            className="mt-7 inline-flex h-12 items-center gap-2 rounded-full bg-primary px-5 text-sm font-bold text-on-primary transition-all hover:-translate-y-0.5 hover:bg-primary-hover"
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
