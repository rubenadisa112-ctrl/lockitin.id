"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  ArrowUpRight,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  ShieldCheck,
  Ticket,
  UserRound,
  X,
} from "lucide-react";
import { useDemo } from "@/components/demo-provider";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import type { Role } from "@/lib/types";
import { cn } from "@/lib/utils";

type NavItem = { label: string; href: string };

function navItemsFor(role: Role | null): NavItem[] {
  const items: NavItem[] = [
    { label: "Jelajahi event", href: "/#discover" },
    { label: "Cara kerja", href: "/#how-it-works" },
  ];

  if (role === "admin") {
    items.push(
      { label: "Admin", href: "/admin" },
      { label: "Dashboard", href: "/organizer" },
      { label: "Check-in", href: "/check-in" },
    );
  } else if (role === "organizer") {
    items.push(
      { label: "Dashboard", href: "/organizer" },
      { label: "Check-in", href: "/check-in" },
    );
  } else if (role === "user") {
    items.push(
      { label: "Tiket saya", href: "/tiket" },
      { label: "Jadi organizer", href: "/organizer/daftar" },
    );
  } else {
    items.push(
      { label: "Untuk organizer", href: "/organizer/daftar" },
      { label: "Masuk", href: "/masuk" },
    );
  }

  return items;
}

export function SiteHeader({
  variant = "default",
}: {
  variant?: "default" | "dashboard";
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { user, logout } = useDemo();
  const navItems = navItemsFor(user?.role ?? null);

  function isActive(href: string) {
    if (href.startsWith("/#")) return false;
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  function handleLogout() {
    logout();
    setOpen(false);
  }

  const primaryAction = user ? (
    user.role === "user" ? (
      <Link
        href="/organizer/daftar"
        className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-bold text-on-primary transition-all hover:-translate-y-0.5 hover:bg-primary-hover"
      >
        Jadi organizer
        <ArrowUpRight className="h-4 w-4" />
      </Link>
    ) : (
      <Link
        href="/organizer/new"
        className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-bold text-on-primary transition-all hover:-translate-y-0.5 hover:bg-primary-hover"
      >
        Buat event
        <ArrowUpRight className="h-4 w-4" />
      </Link>
    )
  ) : (
    <Link
      href="/masuk?next=%2Forganizer%2Fdaftar"
      className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-bold text-on-primary transition-all hover:-translate-y-0.5 hover:bg-primary-hover"
    >
      Jadi organizer
      <ArrowUpRight className="h-4 w-4" />
    </Link>
  );

  return (
    <header className="sticky top-0 z-50 border-b border-line/70 bg-nav/90 backdrop-blur-xl">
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
          className="hidden items-center gap-6 lg:flex"
          aria-label="Navigasi utama"
        >
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={cn(
                "text-sm font-semibold transition-colors hover:text-ink",
                isActive(item.href) ? "text-accent" : "text-muted",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          <ThemeToggle />
          {user ? (
            <>
              {user.role === "admin" ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.1em] text-accent">
                  <ShieldCheck className="h-3 w-3" />
                  Admin
                </span>
              ) : null}
              <div className="flex items-center gap-2 rounded-full border border-line bg-paper p-1 pr-1.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary text-xs font-extrabold text-primary-strong">
                  {user.name.trim().charAt(0).toUpperCase() || "U"}
                </span>
                <Link
                  href="/profil"
                  className="max-w-[112px] truncate text-xs font-bold text-ink hover:text-accent"
                  title="Profil saya"
                >
                  {user.name}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-muted transition-colors hover:bg-danger-soft hover:text-danger-text"
                  aria-label="Keluar"
                  title="Keluar"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
              {primaryAction}
            </>
          ) : (
            <>
              <Link
                href="/masuk"
                className="inline-flex h-10 items-center gap-2 rounded-full border border-line bg-paper px-4 text-sm font-bold text-ink transition-colors hover:bg-subtle"
              >
                <LogIn className="h-4 w-4" />
                Masuk
              </Link>
              {primaryAction}
            </>
          )}
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <ThemeToggle />
          {user ? (
            <Link
              href="/profil"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary text-xs font-extrabold text-primary-strong"
              aria-label="Profil saya"
            >
              {user.name.trim().charAt(0).toUpperCase() || "U"}
            </Link>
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
          "overflow-hidden border-t border-line/70 bg-nav transition-[max-height,opacity] duration-300 lg:hidden",
          open ? "max-h-[620px] opacity-100" : "max-h-0 opacity-0",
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
              aria-current={isActive(item.href) ? "page" : undefined}
              className={cn(
                "rounded-xl px-3 py-2.5 text-base font-semibold transition-colors hover:bg-subtle",
                isActive(item.href)
                  ? "bg-active-nav text-accent"
                  : "text-ink",
              )}
            >
              {item.label}
            </Link>
          ))}

          {user ? (
            <div className="mt-3 rounded-2xl border border-line bg-paper p-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary text-xs font-extrabold text-primary-strong">
                  <UserRound className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-extrabold text-ink">{user.name}</p>
                  <p className="truncate text-[11px] text-muted">
                    {user.role === "admin"
                      ? "Admin"
                      : user.role === "organizer"
                        ? "Organizer"
                        : "Peserta"}
                    {user.interests.length > 0 ? ` · ${user.interests.join(" · ")}` : ""}
                  </p>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Link
                  href="/profil"
                  onClick={() => setOpen(false)}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-line bg-paper text-xs font-bold text-ink"
                >
                  <UserRound className="h-3.5 w-3.5" />
                  Profil
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-danger-soft text-xs font-bold text-danger-text"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Keluar
                </button>
              </div>
              {user.role === "user" ? (
                <Link
                  href="/tiket"
                  onClick={() => setOpen(false)}
                  className="mt-2 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-secondary text-xs font-bold text-accent"
                >
                  <Ticket className="h-3.5 w-3.5" />
                  Tiket saya
                </Link>
              ) : (
                <Link
                  href="/organizer/new"
                  onClick={() => setOpen(false)}
                  className="mt-2 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-primary text-xs font-bold text-on-primary"
                >
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  Buat event
                </Link>
              )}
            </div>
          ) : null}

          {!user ? (
            <Link
              href="/masuk"
              onClick={() => setOpen(false)}
              className="mt-2 inline-flex h-11 items-center justify-center gap-2 rounded-full border border-line bg-paper px-4 text-sm font-bold text-ink"
            >
              <LogIn className="h-4 w-4" />
              Masuk
            </Link>
          ) : null}

          {!user || user.role === "user" ? (
            <Link
              href="/organizer/daftar"
              onClick={() => setOpen(false)}
              className="mt-2 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-4 text-sm font-bold text-on-primary"
            >
              Jadi organizer
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          ) : null}
        </nav>
      </div>
    </header>
  );
}
