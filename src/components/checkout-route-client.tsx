"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Ticket } from "lucide-react";
import { CheckoutClient } from "@/components/checkout-client";
import { useDemo } from "@/components/demo-provider";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getRemaining } from "@/lib/utils";

export function CheckoutRouteClient({ slug }: { slug: string }) {
  const { events } = useDemo();
  const searchParams = useSearchParams();
  const event = events.find(
    (item) => item.slug === slug && item.status === "live",
  );

  if (!event) {
    return (
      <>
        <SiteHeader />
        <main className="flex flex-1 items-center justify-center px-5 py-20">
          <div className="max-w-[480px] text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-[12px] border border-line bg-subtle text-ink">
              <Ticket className="h-6 w-6" />
            </span>
            <p className="lx-eyebrow mt-6 text-muted">
              Checkout tidak tersedia
            </p>
            <h1 className="type-h1 mt-3 tracking-[-0.04em] text-ink">
              Event ini belum tayang atau sudah ditutup.
            </h1>
            <p className="type-support mx-auto mt-3 max-w-[400px] text-muted">
              Hanya event berstatus live yang bisa diamankan kursinya. Cek acara lain yang
              tersedia di beranda.
            </p>
            <Link
              href="/#discover"
              className="lx-btn lx-btn-primary mt-7 h-12 px-5"
            >
              <ArrowLeft className="h-4 w-4" />
              Jelajahi event live
            </Link>
          </div>
        </main>
        <SiteFooter />
      </>
    );
  }

  const remaining = getRemaining(event);
  const rawQuantity = Number(searchParams.get("qty"));
  const maxQuantity = Math.max(1, Math.min(4, remaining));
  const initialQty = Number.isFinite(rawQuantity)
    ? Math.min(Math.max(Math.floor(rawQuantity), 1), maxQuantity)
    : 1;

  return <CheckoutClient event={event} initialQty={initialQty} />;
}
