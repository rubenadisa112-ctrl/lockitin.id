"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  CalendarDays,
  LogIn,
  MapPin,
  Megaphone,
  Sparkles,
} from "lucide-react";
import { useDemo } from "@/components/demo-provider";
import { formatEventDate, formatIDR, getRemaining } from "@/lib/utils";

export function HomeBanner() {
  const { user, openAuth, events } = useDemo();

  const visible = events.filter(
    (event) =>
      event.status === "live" &&
      event.banner &&
      (!user ||
        event.targetInterests.length === 0 ||
        event.targetInterests.some((interest) => user.interests.includes(interest))),
  );
  const event = visible[0];

  if (!event) return null;

  const remaining = getRemaining(event);
  const matchedInterests = user
    ? event.targetInterests.filter((interest) =>
        user.interests.includes(interest),
      )
    : [];

  return (
    <section className="border-b border-line bg-cream">
      <div className="mx-auto max-w-[1320px] px-5 py-10 sm:px-8 lg:py-12">
        <div className="relative overflow-hidden rounded-[24px] border border-line bg-paper text-white">
          <Image
            src={event.image}
            alt={event.imageAlt}
            fill
            sizes="(max-width: 1440px) 100vw, 1320px"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-black/25" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

          <div className="relative flex min-h-[430px] flex-col justify-end p-6 sm:p-9 lg:min-h-[460px] lg:p-12">
            <div className="max-w-[620px]">
              <div className="flex flex-wrap items-center gap-2">
                <span className="lx-tag border-white/20 bg-white/10 text-white">
                  <Megaphone className="h-3.5 w-3.5" />
                  Banner promosi organizer
                </span>
                <span className="lx-tag border-white/15 bg-transparent text-white/65">
                  <Sparkles className="h-3.5 w-3.5" />
                  {user ? "Ditampilkan untukmu" : "Untuk semua pengunjung"}
                </span>
              </div>

              <p className="lx-eyebrow mt-6 text-white/60">
                {event.category} · {event.area}
              </p>
              <h2 className="type-h2 mt-3 max-w-[620px] tracking-[-0.04em] text-white">
                {event.title}
              </h2>
              <p className="type-support mt-4 max-w-[520px] text-white/70">
                {event.tagline}
              </p>

              <div className="type-label mt-5 flex flex-wrap gap-x-5 gap-y-2 text-white/65">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="h-3.5 w-3.5 text-white" />
                  {formatEventDate(event.date)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-white" />
                  {event.venue}
                </span>
                <span className="inline-flex items-center gap-1.5 tabular-nums text-white">
                  {event.price === 0 ? "Gratis" : formatIDR(event.price)}
                  <span className="text-white/50">· sisa {remaining} kursi</span>
                </span>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href={`/events/${event.slug}`}
                  className="lx-btn lx-btn-white h-12 px-5"
                >
                  Lihat acara
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                {!user ? (
                  <button
                    type="button"
                    onClick={() => openAuth("login")}
                    className="lx-btn lx-btn-outline-white h-12 px-5"
                  >
                    <LogIn className="h-4 w-4" />
                    Masuk untuk personalisasi
                  </button>
                ) : null}
              </div>

              {user ? (
                <p className="type-support mt-4 text-white/50">
                  {matchedInterests.length > 0
                    ? `Cocok dengan minat ${matchedInterests.join(" & ")}. Banner ini hanya tampil untuk audiens yang relevan.`
                    : "Banner ini tampil untuk semua pengunjung yang sudah masuk."}
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
