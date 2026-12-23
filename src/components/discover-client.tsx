"use client";

import { useMemo, useState } from "react";
import { ChevronDown, LogIn, Search, SlidersHorizontal, Sparkles, X } from "lucide-react";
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
  const [showAll, setShowAll] = useState(false);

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
  const displayedEvents = showAll ? filtered : filtered.slice(0, 6);

  function resetFilters() {
    setQuery("");
    setArea("Semua area");
    setCategory("Semua");
    setPrice("all");
    setForYou(false);
  }

  return (
    <div>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="lx-eyebrow text-muted">
            {forYou && user ? "Rekomendasi sesuai minat" : "Pilihan minggu ini"}
          </p>
          <h2 className="type-h2 mt-3 max-w-[560px] tracking-[-0.04em] text-ink">
            {forYou && user
              ? `Untukmu, ${user.name.split(" ")[0] || "kamu"}.`
              : "Lagi rame di sekitarmu."}
          </h2>
        </div>
        <p className="type-support hidden max-w-[300px] text-right text-muted sm:block">
          {forYou && user
            ? "Acara yang paling dekat dengan minatmu muncul lebih dulu, setelah acara Sorotan."
            : "Acara Sorotan tampil paling atas, lalu rekomendasi minatmu. Kursi dihitung real-time."}
        </p>
      </div>

      <div className="mt-8 rounded-[20px] border border-line bg-paper p-3 sm:p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari workshop, live cooking, komunitas, atau lokasi…"
              className="lx-input h-12 pl-11 pr-4"
              aria-label="Cari event"
            />
          </div>

          <button
            type="button"
            onClick={() => setShowFilters((value) => !value)}
            className={cn(
              "lx-btn h-12 border px-5",
              showFilters || hasActiveFilters
                ? "border-black bg-black text-white"
                : "border-line bg-paper text-ink hover:bg-subtle",
            )}
            aria-expanded={showFilters}
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filter
            {activeFilterCount > 0 ? (
              <span className="type-label flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 tabular-nums text-on-primary">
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
                  "type-action inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 transition-colors",
                  forYou
                    ? "border-primary bg-primary-soft text-ink"
                    : "border-line bg-subtle text-ink hover:bg-primary-soft/60",
                )}
              >
                <Sparkles className="h-3.5 w-3.5" />
                Untukmu · {forYouCount} acara
              </button>
              <span className="type-label text-muted">
                Minat: {user.interests.join(", ")}
              </span>
            </>
          ) : (
            <button
              type="button"
              onClick={() => openAuth("login")}
              className="type-action inline-flex items-center gap-1.5 rounded-full border border-line bg-subtle px-3.5 py-2 text-ink transition-colors hover:bg-primary-soft/60"
            >
              <LogIn className="h-3.5 w-3.5 text-accent" />
              Masuk untuk membuka rekomendasi “Untukmu”
            </button>
          )}
        </div>

        <div className="mt-3 hidden flex-wrap items-center gap-2 border-t border-line pt-3 sm:flex">
          <span className="type-label mr-1 uppercase tracking-[0.14em] text-muted">
            Area
          </span>
          {areas.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setArea(item)}
              className={cn(
                "type-action rounded-full px-3 py-1.5 transition-colors",
                area === item
                  ? "bg-primary text-on-primary"
                  : "bg-subtle text-ink/75 hover:bg-secondary",
              )}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="no-scrollbar mt-2 flex gap-2 overflow-x-auto pb-1">
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              className={cn(
                "type-action shrink-0 rounded-full border px-3 py-1.5 transition-colors",
                category === item
                  ? "border-primary bg-primary text-on-primary"
                  : "border-line bg-paper text-muted hover:bg-subtle hover:text-ink",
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
                <p className="type-label mb-2 uppercase tracking-[0.14em] text-muted sm:hidden">
                  Area
                </p>
                <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1 sm:hidden">
                  {areas.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setArea(item)}
                      className={cn(
                        "type-action shrink-0 rounded-full px-3 py-1.5 transition-colors",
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
                <p className="type-label mb-2 uppercase tracking-[0.14em] text-muted">
                  Harga
                </p>
                <div className="flex flex-wrap gap-2">
                  {priceFilters.map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setPrice(item.value)}
                      className={cn(
                        "type-action rounded-full border px-3 py-1.5 transition-colors",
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
            <p className="type-label tabular-nums text-muted">
              {filtered.length} event cocok dengan filtermu.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="type-action inline-flex items-center gap-1 text-accent transition-colors hover:text-ink"
            >
              <X className="h-3.5 w-3.5" />
              Reset filter
            </button>
          </div>
        ) : null}
      </div>

      {filtered.length > 0 ? (
        <>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {displayedEvents.map((event) => (
              <EventCard key={event.id} event={event} className="animate-rise-in" />
            ))}
          </div>
          {filtered.length > 6 ? (
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={() => setShowAll((value) => !value)}
                aria-expanded={showAll}
                className="lx-btn lx-btn-outline h-11 px-5"
              >
                {showAll ? "Tampilkan lebih sedikit" : `Tampilkan semua ${filtered.length} event`}
                <ChevronDown
                  className={cn(
                    "h-4 w-4 transition-transform",
                    showAll ? "rotate-180" : "",
                  )}
                />
              </button>
            </div>
          ) : null}
        </>
      ) : (
        <div className="mt-7 rounded-[16px] border border-dashed border-line bg-paper px-6 py-16 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[10px] bg-subtle text-ink">
            <Search className="h-5 w-5" />
          </div>
          <h3 className="type-h3 mt-4 text-ink">Belum ada yang cocok</h3>
          <p className="type-support mx-auto mt-1.5 max-w-sm text-muted">
            Coba longgarkan filter atau matikan mode Untukmu. Event baru terus ditambahkan
            setiap minggu.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="type-action mt-5 inline-flex h-10 items-center rounded-full bg-primary px-4 text-on-primary"
          >
            Lihat semua event
          </button>
        </div>
      )}
    </div>
  );
}
