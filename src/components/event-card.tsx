"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MapPin, Sparkles, Star, Users } from "lucide-react";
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
        "group flex h-full flex-col overflow-hidden rounded-[16px] border bg-paper shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_32px_-24px_rgba(0,0,0,0.28)]",
        event.highlight
          ? "border-[#8fe3ad] shadow-[0_0_0_3px_rgba(193,251,212,0.65)]"
          : "border-line",
        className,
      )}
    >
      <Link
        href={`/events/${event.slug}`}
        className="relative block aspect-[4/3] overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        aria-label={`Lihat detail ${event.title}`}
      >
        <Image
          src={event.image}
          alt={event.imageAlt}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-700 group-hover:scale-[1.05]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-inverse/45 via-transparent to-transparent" />
        <div className="absolute left-3.5 top-3.5 flex items-center gap-2">
          <span className="flex h-12 w-12 flex-col items-center justify-center rounded-[10px] bg-white/95 text-black shadow-sm backdrop-blur">
            <span className="type-label uppercase tracking-[0.12em] text-[#52525b]">
              {day.month}
            </span>
            <span className="font-body mt-0.5 text-[1.125rem] font-bold leading-none tabular-nums">{day.day}</span>
          </span>
          {event.highlight ? (
            <span className="type-label inline-flex items-center gap-1 rounded-full bg-[#c1fbd4] px-2.5 py-1 uppercase tracking-[0.1em] text-[#0a5c2b] shadow-sm">
              <Sparkles className="h-3 w-3" />
              Sorotan
            </span>
          ) : event.badge ? (
            <span className="type-label rounded-full bg-black/80 px-2.5 py-1 uppercase tracking-[0.1em] text-white backdrop-blur">
              {event.badge}
            </span>
          ) : null}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <p className="type-label uppercase tracking-[0.13em] text-muted">
          {event.category}
        </p>
        <div className="type-label mt-1.5 flex items-center gap-1.5 tabular-nums text-muted">
          <MapPin className="h-3.5 w-3.5 text-ink" />
          {event.area}
          <span className="text-line">•</span>
          {formatEventDateShort(event.date)}
          {event.reviewCount && event.reviewCount > 0 ? (
            <span className="ml-auto inline-flex items-center gap-1 text-ink">
              <Star className="h-3 w-3 fill-black text-black" />
              {(event.rating ?? 0).toFixed(1)}
              <span className="font-semibold text-muted">({event.reviewCount})</span>
            </span>
          ) : null}
        </div>

        <Link href={`/events/${event.slug}`} className="mt-1 block">
          <h3 className="type-h3 tracking-[-0.025em] text-ink transition-colors group-hover:opacity-70">
            {event.title}
          </h3>
        </Link>
        <p className="type-support mt-2 line-clamp-2 text-muted">{event.tagline}</p>

        {matched ? (
          <span className="type-label mt-3 inline-flex w-fit items-center gap-1.5 rounded-full bg-[#c1fbd4] px-2.5 py-1 text-[#0a5c2b]">
            <Sparkles className="h-3 w-3" />
            Cocok untukmu
          </span>
        ) : null}

        <div className="mt-4 flex items-center gap-2">
          <span
            className="type-label flex h-7 w-7 items-center justify-center rounded-full text-white"
            style={{ backgroundColor: event.host.color }}
          >
            {event.host.initials}
          </span>
          <span className="type-label text-ink/80">{event.host.name}</span>
          {event.host.verified ? (
            <span className="type-label inline-flex h-4 w-4 items-center justify-center rounded-full bg-black text-white">
              ✓
            </span>
          ) : null}
        </div>

        <div className="mt-auto flex items-end justify-between gap-4 border-t border-line pt-4">
          <div>
            <p className="type-label uppercase tracking-[0.13em] text-muted">
              {isFree ? "Masuk" : "Mulai dari"}
            </p>
            <p className="font-body mt-0.5 text-[1.125rem] font-bold tracking-[-0.02em] tabular-nums text-ink">
              {isFree ? "Gratis" : formatIDR(event.price)}
            </p>
          </div>
          <div className="flex flex-col items-end gap-1.5">
            <span
              className={cn(
                "type-label inline-flex items-center gap-1 rounded-full px-2.5 py-1 tabular-nums",
                remaining <= 5
                  ? "bg-warning-soft text-warning-text"
                  : "bg-subtle text-ink",
              )}
            >
              <Users className="h-3 w-3" />
              {remaining <= 5 ? `Sisa ${remaining} kursi` : `${remaining} kursi`}
            </span>
            <span className="type-action inline-flex items-center gap-1 text-ink">
              Lihat detail
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
