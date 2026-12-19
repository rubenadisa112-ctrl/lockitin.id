import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckoutRouteClient } from "@/components/checkout-route-client";
import { events, getEvent } from "@/lib/data";

type CheckoutPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return events
    .filter((event) => event.status === "live")
    .map((event) => ({ slug: event.slug }));
}

export async function generateMetadata({
  params,
}: CheckoutPageProps): Promise<Metadata> {
  const { slug } = await params;
  const event = getEvent(slug);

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
