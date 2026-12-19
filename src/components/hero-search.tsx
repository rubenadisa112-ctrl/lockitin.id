"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";

export function HeroSearch() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = query.trim();
    router.push(value ? `/?q=${encodeURIComponent(value)}#discover` : "/#discover");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-8 flex w-full max-w-[540px] flex-col gap-2 rounded-[22px] border border-line bg-paper p-2 shadow-[0_18px_45px_-30px_rgba(61,48,43,0.4)] sm:flex-row sm:items-center"
      role="search"
    >
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Cari workshop, yoga, film club…"
          className="h-12 w-full rounded-2xl bg-transparent pl-10 pr-3 text-sm font-semibold text-ink outline-none placeholder:font-medium placeholder:text-muted"
          aria-label="Cari micro-event di Bali"
        />
      </div>
      <button
        type="submit"
        className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-2xl bg-primary px-5 text-sm font-bold text-on-primary transition-all hover:-translate-y-0.5 hover:bg-primary-hover"
      >
        Cari event
        <ArrowRight className="h-4 w-4" />
      </button>
    </form>
  );
}
