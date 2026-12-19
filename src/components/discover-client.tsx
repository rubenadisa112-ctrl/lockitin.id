"use client";

import { useMemo, useState } from "react";
import { LogIn, Search, SlidersHorizontal, Sparkles, X } from "lucide-react";
import { useDemo } from "@/components/demo-provider";
import { EventCard } from "@/components/event-card";
import { areas, categories } from "@/lib/data";
import type { Area, EventCategory } from "@/lib/types";
import { cn, eventMatchesInterests } from "@/lib/utils";

type PriceFilter = "all" | "free" | "under50" | "over50";

const priceFilters: Array<{ value: PriceFilter; label: string }> = [
  { value: "all", label: "Semua harga" },
  { value: "free", label: "Gratis" },
  { value: "under50", label: "< Rp 50 rb" },
  { value: "over50", label: "Rp 50 rb+" },
];

type DiscoverClientProps = {
  initialQuery?: string;
  initialArea?: string;
  initialCategory?: string;
};

export function DiscoverClient({
  initialQuery = "",
  initialArea = "Semua area",
  initialCategory = "Semua",
}: DiscoverClientProps) {
  const { user, events, openAuth, forYouRequest } = useDemo();
  const [query, setQuery] = useState(initialQuery);
  const [area, setArea] = useState<Area | "Semua area">(
    areas.includes(initialArea as Area) ? (initialArea as Area) : "Semua area",
  );
  const [category, setCategory] = useState<EventCategory | "Semua">(
    categories.includes(initialCategory as EventCategory)
      ? (initialCategory as EventCategory)
      : "Semua",
  );
  const [price, setPrice] = useState<PriceFilter>("all");
  const [forYouOverrides, setForYouOverrides] = useState<
    Record<string, boolean>
  >({});
  const personalizationKey = `${forYouRequest}:${user?.email ?? "guest"}:${user?.interests.join("|") ?? ""}`;
  const forYou = forYouOverrides[personalizationKey] ?? Boolean(user);
  const [showFilters, setShowFilters] = useState(
    initialCategory !== "Semua" ||
      initialArea !== "Semua area" ||
      initialQuery !== "",
  );

  function setForYou(next: boolean) {
    setForYouOverrides((current) => ({
      ...current,
      [personalizationKey]: next,
    }));
  }

  const liveEvents = useMemo(
    () => events.filter((event) => event.status === "live"),
    [events],
  );

  const forYouCount = useMemo(
    () =>
      user
        ? liveEvents.filter((event) => eventMatchesInterests(event, user.interests)).length
        : 0,
    [liveEvents, user],
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();

    const matches = liveEvents.filter((event) => {
      const matchesQuery =
        !needle ||
        [
          event.title,
          event.tagline,
          event.host.name,
          event.area,
          event.category,
          event.venue,
        ]
          .join(" ")
          .toLowerCase()
          .includes(needle);
      const matchesArea = area === "Semua area" || event.area === area;
      const matchesCategory = category === "Semua" || event.category === category;
      const matchesPrice =
        price === "all" ||
        (price === "free" && event.price === 0) ||
        (price === "under50" && event.price > 0 && event.price < 50000) ||
        (price === "over50" && event.price >= 50000);
      const matchesForYou =
        !forYou || !user || eventMatchesInterests(event, user.interests);

      return (
        matchesQuery &&
        matchesArea &&
        matchesCategory &&
        matchesPrice &&
        matchesForYou
      );
    });

    return [...matches].sort((first, second) => {
      const rank = (event: (typeof matches)[number]) => {
        if (event.highlight) return 0;
        if (user && eventMatchesInterests(event, user.interests)) return 1;
        return 2;
      };
      return rank(first) - rank(second);
    });
  }, [area, category, forYou, liveEvents, price, query, user]);

  const activeFilterCount = [
    query !== "",
    area !== "Semua area",
    category !== "Semua",
    price !== "all",
    forYou,
  ].filter(Boolean).length;
  const hasActiveFilters = activeFilterCount > 0;

  function resetFilters() {
    setQuery("");
    setArea("Semua area");
    setCategory("Semua");
    setPrice("all");
    setForYou(false);
  }

  return (
    <div id="discover" className="scroll-mt-24">
      <div className="rounded-[28px] border border-line bg-paper p-4 shadow-[0_18px_50px_-35px_rgba(61,48,43,0.28)] sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari workshop, live cooking, komunitas, atau lokasi…"
              className="h-12 w-full rounded-2xl border border-field-border bg-field pl-11 pr-4 text-sm font-medium text-ink outline-none transition-colors placeholder:text-muted focus:border-primary"
              aria-label="Cari event"
            />
          </div>

          <button
            type="button"
            onClick={() => setShowFilters((value) => !value)}
            className={cn(
              "inline-flex h-12 items-center justify-center gap-2 rounded-2xl border px-4 text-sm font-bold transition-colors",
              showFilters || hasActiveFilters
                ? "border-primary bg-secondary text-accent"
                : "border-line bg-paper text-ink hover:bg-subtle",
            )}
            aria-expanded={showFilters}
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filter
            {activeFilterCount > 0 ? (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] text-on-primary">
                {activeFilterCount}
              </span>
            ) : null}
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {user ? (
            <>
              <button
                type="button"
                onClick={() => setForYou(!forYou)}
                aria-pressed={forYou}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-bold transition-colors",
                  forYou
                    ? "border-primary bg-primary-soft text-ink"
                    : "border-line bg-subtle text-ink hover:bg-primary-soft/60",
                )}
              >
                <Sparkles className="h-3.5 w-3.5" />
                Untukmu · {forYouCount} acara
              </button>
              <span className="text-[11px] font-semibold text-muted">
                Minat: {user.interests.join(", ")}
              </span>
            </>
          ) : (
            <button
              type="button"
              onClick={() => openAuth("login")}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-subtle px-3.5 py-2 text-xs font-bold text-ink transition-colors hover:bg-primary-soft/60"
            >
              <LogIn className="h-3.5 w-3.5 text-accent" />
              Masuk untuk membuka rekomendasi “Untukmu”
            </button>
          )}
        </div>

        <div className="mt-4 hidden flex-wrap items-center gap-2 sm:flex">
          <span className="mr-1 text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
            Area
          </span>
          {areas.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setArea(item)}
              className={cn(
                "rounded-full px-3 py-1.5 text-xs font-bold transition-colors",
                area === item
                  ? "bg-primary text-on-primary"
                  : "bg-subtle text-ink/75 hover:bg-secondary",
              )}
            >
              {item}
            </button>
          ))}
        </div>

        <div
          className={cn(
            "grid transition-[grid-template-rows,opacity] duration-300",
            showFilters
              ? "mt-4 grid-rows-[1fr] opacity-100"
              : "grid-rows-[0fr] opacity-0",
          )}
        >
          <div className="overflow-hidden">
            <div className="space-y-4 border-t border-line pt-4">
              <div>
                <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-muted sm:hidden">
                  Area
                </p>
                <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1 sm:hidden">
                  {areas.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setArea(item)}
                      className={cn(
                        "shrink-0 rounded-full px-3 py-1.5 text-xs font-bold transition-colors",
                        area === item
                          ? "bg-primary text-on-primary"
                          : "bg-subtle text-ink/75 hover:bg-secondary",
                      )}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
                  Kategori
                </p>
                <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
                  {categories.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setCategory(item)}
                      className={cn(
                        "shrink-0 rounded-full border px-3 py-1.5 text-xs font-bold transition-colors",
                        category === item
                          ? "border-primary bg-primary text-on-primary"
                          : "border-line bg-paper text-ink/75 hover:bg-subtle",
                      )}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
                  Harga
                </p>
                <div className="flex flex-wrap gap-2">
                  {priceFilters.map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setPrice(item.value)}
                      className={cn(
                        "rounded-full border px-3 py-1.5 text-xs font-bold transition-colors",
                        price === item.value
                          ? "border-primary bg-primary text-on-primary"
                          : "border-line bg-paper text-ink/75 hover:bg-subtle",
                      )}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {hasActiveFilters ? (
          <div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-3">
            <p className="text-xs font-semibold text-muted">
              {filtered.length} event cocok dengan filtermu.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-xs font-bold text-accent transition-colors hover:text-ink"
            >
              <X className="h-3.5 w-3.5" />
              Reset filter
            </button>
          </div>
        ) : null}
      </div>

      <div className="mt-7 flex items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-accent">
            {forYou && user
              ? "Rekomendasi sesuai minat"
              : "Pilihan minggu ini"}
          </p>
          <h2 className="mt-1.5 font-display text-[38px] leading-[0.95] tracking-[-0.02em] text-ink sm:text-[46px]">
            {forYou && user
              ? `Untukmu, ${user.name.split(" ")[0] || "kamu"}.`
              : "Lagi rame di sekitarmu."}
          </h2>
        </div>
        <p className="hidden max-w-[280px] text-right text-xs leading-5 text-muted sm:block">
          {forYou && user
            ? "Acara yang paling dekat dengan minatmu muncul lebih dulu, setelah acara Sorotan."
            : "Acara Sorotan tampil paling atas, lalu rekomendasi minatmu. Kursi dihitung real-time."}
        </p>
      </div>

      {filtered.length > 0 ? (
        <div className="mt-7 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((event) => (
            <EventCard key={event.id} event={event} className="animate-rise-in" />
          ))}
        </div>
      ) : (
        <div className="mt-7 rounded-[28px] border border-dashed border-line bg-paper px-6 py-16 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-subtle text-accent">
            <Search className="h-5 w-5" />
          </div>
          <h3 className="mt-4 text-lg font-extrabold text-ink">Belum ada yang cocok</h3>
          <p className="mx-auto mt-1.5 max-w-sm text-sm leading-6 text-muted">
            Coba longgarkan filter atau matikan mode Untukmu. Event baru terus ditambahkan
            setiap minggu.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 inline-flex h-10 items-center rounded-full bg-primary px-4 text-sm font-bold text-on-primary"
          >
            Lihat semua event
          </button>
        </div>
      )}
    </div>
  );
}
