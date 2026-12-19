"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MapPin, Sparkles, Users } from "lucide-react";
import { useDemo } from "@/components/demo-provider";
import type { EventItem } from "@/lib/types";
import {
  cn,
  eventMatchesInterests,
  formatEventDateShort,
  formatIDR,
  getDayParts,
  getRemaining,
} from "@/lib/utils";

const categoryStyles: Record<string, string> = {
  Olahraga: "bg-secondary text-primary-strong",
  "Live cooking": "bg-primary-soft text-primary-strong",
  Networking: "bg-warning-soft text-warning-text",
  Musik: "bg-subtle text-accent",
  Kuliner: "bg-primary-soft text-primary-strong",
  "Seni & Budaya": "bg-secondary text-primary-strong",
  Teknologi: "bg-subtle text-accent",
  Wellness: "bg-secondary text-primary-strong",
  Sosial: "bg-warning-soft text-warning-text",
};

export function EventCard({
  event,
  className,
}: {
  event: EventItem;
  className?: string;
}) {
  const { user } = useDemo();
  const day = getDayParts(event.date);
  const remaining = getRemaining(event);
  const isFree = event.price === 0;
  const matched = user ? eventMatchesInterests(event, user.interests) : false;

  return (
    <article
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-[26px] border bg-paper shadow-[0_1px_0_rgba(61,48,43,0.05)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_22px_50px_-28px_rgba(61,48,43,0.28)]",
        event.highlight
          ? "border-primary/60 shadow-[0_0_0_3px_rgba(201,137,107,0.18)]"
          : "border-line",
        className,
      )}
    >
      <Link
        href={`/events/${event.slug}`}
        className="relative block aspect-[16/11] overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        aria-label={`Lihat detail ${event.title}`}
      >
        <Image
          src={event.image}
          alt={event.imageAlt}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-700 group-hover:scale-[1.05]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-inverse/40 via-transparent to-transparent" />
        <div className="absolute left-3.5 top-3.5 flex flex-wrap items-center gap-2">
          <span className="flex h-[54px] w-[54px] flex-col items-center justify-center rounded-2xl bg-paper/95 text-ink shadow-sm backdrop-blur">
            <span className="text-[10px] font-extrabold uppercase leading-none tracking-[0.12em] text-accent">
              {day.month}
            </span>
            <span className="text-xl font-extrabold leading-tight">{day.day}</span>
          </span>
          {event.highlight ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.1em] text-ink shadow-sm">
              <Sparkles className="h-3 w-3" />
              Sorotan
            </span>
          ) : null}
          {event.badge ? (
            <span className="rounded-full bg-inverse px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-on-inverse">
              {event.badge}
            </span>
          ) : null}
        </div>
        <span
          className={cn(
            "absolute right-3.5 top-3.5 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em]",
            categoryStyles[event.category] ?? "bg-secondary text-accent",
          )}
        >
          {event.category}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-muted">
          <MapPin className="h-3.5 w-3.5 text-accent" />
          {event.area}
          <span className="text-line">•</span>
          {formatEventDateShort(event.date)}
        </div>

        <Link href={`/events/${event.slug}`} className="mt-2.5 block">
          <h3 className="text-[19px] font-extrabold leading-[1.2] tracking-[-0.02em] text-ink transition-colors group-hover:text-accent">
            {event.title}
          </h3>
        </Link>
        <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted">{event.tagline}</p>

        {matched ? (
          <span className="mt-3 inline-flex w-fit items-center gap-1.5 rounded-full bg-primary-soft px-2.5 py-1 text-[10px] font-extrabold text-primary-strong">
            <Sparkles className="h-3 w-3" />
            Cocok untukmu
          </span>
        ) : null}

        <div className="mt-4 flex items-center gap-2">
          <span
            className="flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-extrabold text-on-inverse"
            style={{ backgroundColor: event.host.color }}
          >
            {event.host.initials}
          </span>
          <span className="text-xs font-semibold text-ink/80">{event.host.name}</span>
          {event.host.verified ? (
            <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-on-primary">
              ✓
            </span>
          ) : null}
        </div>

        <div className="mt-auto flex items-end justify-between border-t border-line pt-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.13em] text-muted">
              {isFree ? "Masuk" : "Mulai dari"}
            </p>
            <p className="mt-0.5 text-lg font-extrabold tracking-[-0.02em] text-ink">
              {isFree ? "Gratis" : formatIDR(event.price)}
            </p>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold",
                remaining <= 5
                  ? "bg-warning-soft text-warning-text"
                  : "bg-subtle text-accent",
              )}
            >
              <Users className="h-3 w-3" />
              {remaining <= 5 ? `Sisa ${remaining} kursi` : `${remaining} kursi`}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-ink">
              Lihat detail
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
