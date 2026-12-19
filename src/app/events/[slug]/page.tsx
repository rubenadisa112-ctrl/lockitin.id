import type { Metadata } from "next";
import { EventDetailClient } from "@/components/event-detail-client";
import { events, getEvent } from "@/lib/data";

type EventPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return events
    .filter((event) => event.status === "live")
    .map((event) => ({ slug: event.slug }));
}

export async function generateMetadata({ params }: EventPageProps): Promise<Metadata> {
  const { slug } = await params;
  const event = getEvent(slug);

  if (!event) {
    return { title: "Event tidak ditemukan — lockitin.id" };
  }

  return {
    title: `${event.title} — lockitin.id`,
    description: event.tagline,
    openGraph: {
      title: event.title,
      description: event.tagline,
      images: [{ url: event.image }],
    },
  };
}

export default async function EventPage({ params }: EventPageProps) {
  const { slug } = await params;
  return <EventDetailClient slug={slug} />;
}
