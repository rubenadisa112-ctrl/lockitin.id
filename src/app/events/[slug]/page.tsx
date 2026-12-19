import type { Metadata } from "next";
import { EventDetailClient } from "@/components/event-detail-client";
import { getAppData } from "@/lib/db";

type EventPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: EventPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { events } = await getAppData();
  const event = events.find((item) => item.slug === slug) ?? null;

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
