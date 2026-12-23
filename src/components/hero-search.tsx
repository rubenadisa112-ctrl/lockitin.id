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
      className="mt-8 flex w-full max-w-[560px] flex-col gap-2 rounded-[20px] border border-white/10 bg-white p-2 shadow-[0_24px_60px_-32px_rgba(0,0,0,0.8)] sm:flex-row sm:items-center sm:rounded-full sm:p-1.5"
      role="search"
    >
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#71717a]" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Cari workshop, yoga, film club…"
          className="h-12 w-full rounded-full bg-transparent pl-11 pr-4 text-base font-medium text-black outline-none placeholder:text-[#71717a]"
          aria-label="Cari micro-event di Bali"
        />
      </div>
      <button
        type="submit"
        className="lx-btn lx-btn-primary h-12 shrink-0 px-6"
      >
        Cari event
        <ArrowRight className="h-4 w-4" />
      </button>
    </form>
  );
}
