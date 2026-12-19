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
    <section className="border-b border-line bg-cream/60">
      <div className="mx-auto max-w-[1240px] px-5 py-8 sm:px-8 sm:py-10">
        <div className="relative overflow-hidden rounded-[30px] bg-ink text-paper shadow-[0_30px_80px_-50px_rgba(24,37,31,0.8)]">
          <div className="dot-grid absolute inset-0 opacity-[0.13]" />
          <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-coral/25 blur-3xl" />
          <div className="absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-sun/20 blur-3xl" />

          <div className="relative grid items-center gap-7 p-6 sm:p-8 lg:grid-cols-[1.15fr_0.85fr] lg:p-10">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-sun/15 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-sun">
                  <Megaphone className="h-3.5 w-3.5" />
                  Banner promosi organizer
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-paper/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-paper/75">
                  <Sparkles className="h-3.5 w-3.5" />
                  {user ? "Ditampilkan untukmu" : "Untuk semua pengunjung"}
                </span>
              </div>

              <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.16em] text-coral">
                {event.category} · {event.area}
              </p>
              <h2 className="mt-2 max-w-[620px] font-display text-[40px] leading-[0.94] tracking-[-0.03em] sm:text-[52px]">
                {event.title}
              </h2>
              <p className="mt-4 max-w-[560px] text-sm leading-7 text-paper/70">
                {event.tagline}
              </p>

              <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-paper/75">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="h-3.5 w-3.5 text-sun" />
                  {formatEventDate(event.date)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-coral" />
                  {event.venue}
                </span>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href={`/events/${event.slug}`}
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-paper px-5 text-sm font-bold text-ink transition-all hover:-translate-y-0.5 hover:bg-sun"
                >
                  Lihat acara
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                {!user ? (
                  <button
                    type="button"
                    onClick={() => openAuth("login")}
                    className="inline-flex h-12 items-center gap-2 rounded-full border border-paper/20 px-5 text-sm font-bold text-paper transition-colors hover:bg-paper/10"
                  >
                    <LogIn className="h-4 w-4" />
                    Masuk untuk personalisasi
                  </button>
                ) : null}
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-[430px]">
              <div className="rounded-[26px] border border-paper/15 bg-paper/8 p-3 backdrop-blur">
                <div className="relative aspect-[16/10] overflow-hidden rounded-[20px]">
                  <Image
                    src={event.image}
                    alt={event.imageAlt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 430px"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />
                  <span className="absolute left-3 top-3 rounded-full bg-paper/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-ink">
                    {event.host.name}
                  </span>
                  <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.13em] text-paper/65">
                        Tiket mulai
                      </p>
                      <p className="text-xl font-extrabold">
                        {event.price === 0 ? "Gratis" : formatIDR(event.price)}
                      </p>
                    </div>
                    <span className="rounded-full bg-sun px-2.5 py-1 text-[10px] font-extrabold text-ink">
                      Sisa {remaining} kursi
                    </span>
                  </div>
                </div>
                <p className="px-1 py-3 text-[11px] leading-5 text-paper/60">
                  {user
                    ? matchedInterests.length > 0
                      ? `Cocok dengan minat ${matchedInterests.join(" & ")}. Banner ini hanya tampil untuk audiens yang relevan.`
                      : "Banner ini tampil untuk semua pengunjung yang sudah masuk."
                    : "Masuk dan pilih minat supaya banner yang tampil lebih relevan untukmu."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
