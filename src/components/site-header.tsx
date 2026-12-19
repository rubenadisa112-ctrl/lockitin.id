"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowUpRight,
  LogIn,
  LogOut,
  Menu,
  SlidersHorizontal,
  UserRound,
  X,
} from "lucide-react";
import { useDemo } from "@/components/demo-provider";
import { Logo } from "@/components/logo";
import { cn } from "@/lib/utils";

const navItems = [
  { label: "Jelajahi event", href: "/#discover" },
  { label: "Cara kerja", href: "/#how-it-works" },
  { label: "Untuk organizer", href: "/organizer" },
  { label: "Check-in", href: "/check-in" },
];

export function SiteHeader({
  variant = "default",
}: {
  variant?: "default" | "dashboard";
}) {
  const [open, setOpen] = useState(false);
  const { user, openAuth, logout } = useDemo();

  async function handleLogout() {
    logout();
    setOpen(false);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-line/70 bg-cream/85 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] max-w-[1240px] items-center justify-between gap-3 px-5 sm:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <Logo className="shrink-0" />
          {variant === "dashboard" ? (
            <span className="hidden rounded-full border border-line bg-paper px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-muted sm:inline-flex">
              Dashboard
            </span>
          ) : null}
        </div>

        <nav
          className="hidden items-center gap-7 lg:flex"
          aria-label="Navigasi utama"
        >
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-semibold text-muted transition-colors hover:text-ink"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          {user ? (
            <>
              <div className="flex items-center gap-2 rounded-full border border-line bg-paper p-1 pr-1.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sage text-xs font-extrabold text-forest">
                  {user.name.trim().charAt(0).toUpperCase() || "U"}
                </span>
                <span className="max-w-[112px] truncate text-xs font-bold text-ink">
                  {user.name}
                </span>
                <button
                  type="button"
                  onClick={() => openAuth("edit")}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-muted transition-colors hover:bg-mist hover:text-ink"
                  aria-label="Ubah minat"
                  title="Ubah minat"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-muted transition-colors hover:bg-coral-soft hover:text-[#8f3823]"
                  aria-label="Keluar"
                  title="Keluar"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
              <Link
                href="/organizer/new"
                className="inline-flex h-10 items-center gap-2 rounded-full bg-ink px-4 text-sm font-bold text-paper transition-all hover:-translate-y-0.5 hover:bg-forest"
              >
                Buat event
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => openAuth("login")}
                className="inline-flex h-10 items-center gap-2 rounded-full border border-line bg-paper px-4 text-sm font-bold text-ink transition-colors hover:bg-mist"
              >
                <LogIn className="h-4 w-4" />
                Masuk
              </button>
              <Link
                href="/organizer/new"
                className="inline-flex h-10 items-center gap-2 rounded-full bg-ink px-4 text-sm font-bold text-paper transition-all hover:-translate-y-0.5 hover:bg-forest"
              >
                Buat event
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          {user ? (
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sage text-xs font-extrabold text-forest">
              {user.name.trim().charAt(0).toUpperCase() || "U"}
            </span>
          ) : null}
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-paper text-ink"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Tutup menu" : "Buka menu"}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <div
        id="mobile-menu"
        className={cn(
          "overflow-hidden border-t border-line/70 bg-cream transition-[max-height,opacity] duration-300 lg:hidden",
          open ? "max-h-[560px] opacity-100" : "max-h-0 opacity-0",
        )}
      >
        <nav
          className="mx-auto flex max-w-[1240px] flex-col gap-1 px-5 py-4"
          aria-label="Navigasi mobile"
        >
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="rounded-xl px-3 py-2.5 text-base font-semibold text-ink transition-colors hover:bg-mist"
            >
              {item.label}
            </Link>
          ))}

          {user ? (
            <div className="mt-3 rounded-2xl border border-line bg-paper p-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sage text-xs font-extrabold text-forest">
                  <UserRound className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-extrabold text-ink">{user.name}</p>
                  <p className="truncate text-[11px] text-muted">
                    {user.interests.join(" · ")}
                  </p>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    openAuth("edit");
                  }}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-line bg-paper text-xs font-bold text-ink"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  Ubah minat
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-coral-soft text-xs font-bold text-[#8f3823]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Keluar
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                openAuth("login");
              }}
              className="mt-2 inline-flex h-11 items-center justify-center gap-2 rounded-full border border-line bg-paper px-4 text-sm font-bold text-ink"
            >
              <LogIn className="h-4 w-4" />
              Masuk & pilih minat
            </button>
          )}

          <Link
            href="/organizer/new"
            onClick={() => setOpen(false)}
            className="mt-2 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-ink px-4 text-sm font-bold text-paper"
          >
            Buat event
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </nav>
      </div>
    </header>
  );
}
