import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckoutRouteClient } from "@/components/checkout-route-client";
import { getAppData } from "@/lib/db";

type CheckoutPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: CheckoutPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { events } = await getAppData();
  const event = events.find((item) => item.slug === slug) ?? null;

  return {
    title: event
      ? `Checkout ${event.title} — lockitin.id`
      : "Checkout — lockitin.id",
    robots: { index: false, follow: false },
  };
}

export default async function CheckoutPage({ params }: CheckoutPageProps) {
  const { slug } = await params;

  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-sm font-bold text-muted">
          Menyiapkan checkout…
        </div>
      }
    >
      <CheckoutRouteClient slug={slug} />
    </Suspense>
  );
}
