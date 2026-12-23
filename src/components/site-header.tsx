"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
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
import type { Role } from "@/lib/types";
import { cn } from "@/lib/utils";

type NavItem = { label: string; href: string };

function navItemsFor(role: Role | null): NavItem[] {
  if (role === "admin") {
    return [
      { label: "Jelajahi event", href: "/#discover" },
      { label: "Admin", href: "/admin" },
      { label: "Dashboard", href: "/organizer" },
      { label: "Check-in", href: "/check-in" },
    ];
  }

  if (role === "organizer") {
    return [
      { label: "Jelajahi event", href: "/#discover" },
      { label: "Dashboard", href: "/organizer" },
      { label: "Check-in", href: "/check-in" },
      { label: "Paket", href: "/organizer#paket" },
    ];
  }

  if (role === "user") {
    return [
      { label: "Jelajahi event", href: "/#discover" },
      { label: "Cara kerja", href: "/#how-it-works" },
      { label: "Tiket saya", href: "/tiket" },
      { label: "Paket", href: "/organizer#paket" },
    ];
  }

  return [
    { label: "Jelajahi event", href: "/#discover" },
    { label: "Cara kerja", href: "/#how-it-works" },
    { label: "Paket", href: "/organizer#paket" },
    { label: "Tanya jawab", href: "/#faq" },
  ];
}

export function SiteHeader({
  variant = "default",
}: {
  variant?: "default" | "dashboard";
}) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const { user, logout } = useDemo();
  const navItems = navItemsFor(user?.role ?? null);
  const isHome = pathname === "/";
  const overlay = isHome && !scrolled;

  useEffect(() => {
    if (!isHome) return;

    const handleScroll = () => setScrolled(window.scrollY > 28);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isHome]);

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
        className="lx-btn lx-btn-primary h-10 px-4"
      >
        Jadi organizer
        <ArrowUpRight className="h-4 w-4" />
      </Link>
    ) : (
      <Link
        href="/organizer/new"
        className="lx-btn lx-btn-primary h-10 px-4"
      >
        Buat event
        <ArrowUpRight className="h-4 w-4" />
      </Link>
    )
  ) : (
    <Link
      href="/masuk?next=%2Forganizer%2Fdaftar"
      className="type-action inline-flex h-10 items-center gap-2 rounded-full bg-primary px-4 text-on-primary transition-all hover:-translate-y-0.5 hover:bg-primary-hover"
    >
      Jadi organizer
      <ArrowUpRight className="h-4 w-4" />
    </Link>
  );

  return (
    <header
      className={cn(
        "inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-300",
        isHome ? "fixed" : "sticky",
        overlay
          ? "border-b border-transparent bg-transparent"
          : "border-b border-line/70 bg-nav/85 backdrop-blur-xl",
      )}
    >
      <div className="mx-auto flex h-[76px] max-w-[1320px] items-center justify-between gap-3 px-5 sm:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <Logo className="shrink-0" />
          {variant === "dashboard" ? (
            <span className="type-label hidden rounded-full border border-line bg-paper px-2.5 py-1 uppercase tracking-[0.16em] text-muted sm:inline-flex">
              Dashboard
            </span>
          ) : null}
        </div>

        <nav
          className="hidden items-center gap-1 rounded-full border border-line/70 bg-paper/55 p-1 backdrop-blur-md lg:flex"
          aria-label="Navigasi utama"
        >
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={cn(
                "type-action rounded-full px-3.5 py-2 transition-colors",
                isActive(item.href)
                  ? overlay
                    ? "bg-white text-black"
                    : "bg-primary text-on-primary"
                  : overlay
                    ? "text-white/70 hover:text-white"
                    : "text-muted hover:text-ink",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          {user ? (
            <>
              {user.role === "admin" ? (
                <span className="type-label inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1.5 uppercase tracking-[0.1em] text-accent">
                  <ShieldCheck className="h-3 w-3" />
                  Admin
                </span>
              ) : null}
              <div className="flex items-center gap-2 rounded-full border border-line bg-paper p-1 pr-1.5">
                <span className="type-label flex h-8 w-8 items-center justify-center rounded-full bg-secondary text-primary-strong">
                  {user.name.trim().charAt(0).toUpperCase() || "U"}
                </span>
                <Link
                  href="/profil"
                  className="type-label max-w-[112px] truncate text-ink hover:text-accent"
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
                className={cn(
                  "lx-btn h-10 px-4",
                  overlay
                    ? "border border-white/25 text-white hover:bg-white/10"
                    : "border border-line bg-paper text-ink hover:bg-subtle",
                )}
              >
                <LogIn className="h-4 w-4" />
                Masuk
              </Link>
              {primaryAction}
            </>
          )}
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          {user ? (
            <Link
              href="/profil"
              className="type-label flex h-9 w-9 items-center justify-center rounded-full bg-secondary text-primary-strong"
              aria-label="Profil saya"
            >
              {user.name.trim().charAt(0).toUpperCase() || "U"}
            </Link>
          ) : null}
          <button
            type="button"
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-full border transition-colors",
                overlay
                  ? "border-white/25 bg-black/30 text-white backdrop-blur"
                  : "border-line bg-paper text-ink",
              )}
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
          "overflow-hidden border-t transition-[max-height,opacity] duration-300 lg:hidden",
          overlay ? "border-white/10 bg-black/90 backdrop-blur-xl" : "border-line/70 bg-nav",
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
                "type-action rounded-xl px-3 py-2.5 transition-colors hover:bg-subtle",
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
                <span className="type-label flex h-9 w-9 items-center justify-center rounded-full bg-secondary text-primary-strong">
                  <UserRound className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
                  <p className="type-label truncate text-muted">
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
                  className="type-action inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-line bg-paper text-ink"
                >
                  <UserRound className="h-3.5 w-3.5" />
                  Profil
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="type-action inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-danger-soft text-danger-text"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Keluar
                </button>
              </div>
              {user.role === "user" ? (
                <Link
                  href="/tiket"
                  onClick={() => setOpen(false)}
                  className="type-action mt-2 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-secondary text-accent"
                >
                  <Ticket className="h-3.5 w-3.5" />
                  Tiket saya
                </Link>
              ) : (
                <Link
                  href="/organizer/new"
                  onClick={() => setOpen(false)}
                  className="type-action mt-2 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-primary text-on-primary"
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
              className="type-action mt-2 inline-flex h-11 items-center justify-center gap-2 rounded-full border border-line bg-paper px-4 text-ink"
            >
              <LogIn className="h-4 w-4" />
              Masuk
            </Link>
          ) : null}

          {!user || user.role === "user" ? (
            <Link
              href="/organizer/daftar"
              onClick={() => setOpen(false)}
              className="type-action mt-2 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-4 text-on-primary"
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
