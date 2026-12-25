"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  ChevronDown,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  RotateCcw,
  ShieldCheck,
  Ticket,
  UserRound,
  X,
} from "lucide-react";
import { useDemo } from "@/components/demo-provider";
import { Logo } from "@/components/logo";
import { DEMO_MODE, roleHome, roleLabel } from "@/lib/config";
import type { Role } from "@/lib/types";
import { cn } from "@/lib/utils";

type NavItem = { label: string; href: string };

function navItemsFor(role: Role | null): NavItem[] {
  if (role === "admin") {
    return [
      { label: "Jelajahi event", href: "/#discover" },
      { label: "Admin", href: "/admin" },
      { label: "Escalation", href: "/admin/escalation" },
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

function dashboardHref(role: Role): string {
  if (role === "admin") return "/admin";
  if (role === "organizer") return "/organizer";
  return "/tiket";
}

const DEMO_ROLES: Array<{ role: Role; label: string; desc: string }> = [
  { role: "user", label: "Peserta", desc: "Jelajahi event & beli tiket" },
  { role: "organizer", label: "Organizer", desc: "Buat event & check-in" },
  { role: "admin", label: "Admin", desc: "Review event & organizer" },
];

export function SiteHeader({
  variant = "default",
}: {
  variant?: "default" | "dashboard";
}) {
  const [open, setOpen] = useState(false);
  const [demoOpen, setDemoOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const demoRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const pathname = usePathname();
  const { hydrated, user, logout, loginAs, resetDemo } = useDemo();
  const navItems = navItemsFor(user?.role ?? null);
  const isHome = pathname === "/";
  const darkHeader = isHome && !scrolled;

  useEffect(() => {
    if (!isHome) return;

    const handleScroll = () => setScrolled(window.scrollY > 28);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isHome]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (!demoRef.current) return;
      if (!demoRef.current.contains(event.target as Node)) {
        setDemoOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function isActive(href: string) {
    if (href.startsWith("/#")) return false;
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  function handleLogout() {
    logout();
    setOpen(false);
  }

  function handleRoleLogin(role: Role) {
    const result = loginAs(role);
    setDemoOpen(false);
    setOpen(false);
    if (!result.ok) return;
    router.push(roleHome(role));
  }

  function handleResetDemo() {
    resetDemo();
    setDemoOpen(false);
    setOpen(false);
  }

  const linkOverlayClass = darkHeader
    ? "text-white/70 hover:text-white"
    : "text-muted hover:text-ink";

  const primaryAction = user ? (
    user.role === "user" ? (
      <Link
        href="/organizer/daftar"
        className="lx-btn lx-btn-primary h-10 whitespace-nowrap px-4"
      >
        Jadi organizer
        <ArrowUpRight className="h-4 w-4" />
      </Link>
    ) : (
      <Link
        href="/organizer/new"
        className="lx-btn lx-btn-primary h-10 whitespace-nowrap px-4"
      >
        Buat event
        <ArrowUpRight className="h-4 w-4" />
      </Link>
    )
  ) : (
    <Link
      href="/masuk?next=%2Forganizer%2Fdaftar"
      className="type-action inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-full bg-primary px-4 text-on-primary transition-all hover:-translate-y-0.5 hover:bg-primary-hover"
    >
      Jadi organizer
      <ArrowUpRight className="h-4 w-4" />
    </Link>
  );

  const demoDropdown = (
    <div className="relative" ref={demoRef}>
      <button
        type="button"
        onClick={() => setDemoOpen((value) => !value)}
        className={cn(
          "type-action inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-full border px-4 transition-colors",
          darkHeader
            ? "border-white/25 bg-black/30 text-white backdrop-blur hover:bg-white/10"
            : "border-line bg-paper text-ink hover:bg-subtle",
        )}
        aria-expanded={demoOpen}
        aria-haspopup="menu"
      >
        Coba Demo
        <ChevronDown
          className={cn("h-3.5 w-3.5 transition-transform", demoOpen && "rotate-180")}
        />
      </button>
      {demoOpen ? (
        <div
          role="menu"
          className="absolute right-0 top-[calc(100%+8px)] z-50 w-[230px] overflow-hidden rounded-[14px] border border-line bg-paper p-1.5 text-ink shadow-[0_24px_60px_-24px_rgba(0,0,0,0.35)]"
        >
          {DEMO_ROLES.map((item) => (
            <button
              key={item.role}
              type="button"
              role="menuitem"
              onClick={() => handleRoleLogin(item.role)}
              className="flex w-full items-center justify-between gap-2 rounded-[10px] px-3 py-2.5 text-left transition-colors hover:bg-subtle"
            >
              <span>
                <span className="block text-sm font-bold text-ink">{item.label}</span>
                <span className="block text-[11px] text-muted">{item.desc}</span>
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted" />
            </button>
          ))}
          <div className="my-1 h-px bg-line" />
          <button
            type="button"
            role="menuitem"
            onClick={handleResetDemo}
            className="flex w-full items-center gap-2 rounded-[10px] px-3 py-2.5 text-left text-sm font-semibold text-danger-text transition-colors hover:bg-danger-soft"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset data demo
          </button>
        </div>
      ) : null}
    </div>
  );

  return (
    <div className="sticky top-0 z-50">
      {DEMO_MODE ? (
        <div className="flex h-7 items-center justify-center gap-2 bg-primary px-3 text-center text-[10px] font-bold uppercase tracking-[0.16em] text-on-primary sm:text-xs">
          <span className="hidden sm:inline">
            Mode Demo · Database Tidak Aktif · Data Tersimpan di Browser
          </span>
          <span className="sm:hidden">MODE DEMO</span>
        </div>
      ) : null}

      <header
        className={cn(
          "relative border-b transition-[background-color,border-color,backdrop-filter] duration-300",
          darkHeader
            ? "border-white/10 bg-night"
            : "border-line/70 bg-nav/85 backdrop-blur-xl",
        )}
      >
        <div className="mx-auto flex h-[64px] max-w-[1320px] items-center justify-between gap-3 px-5 sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Logo className="shrink-0" tone={darkHeader ? "light" : "dark"} />
            {variant === "dashboard" ? (
              <span
                className={cn(
                  "type-label hidden rounded-full border px-2.5 py-1 uppercase tracking-[0.16em] sm:inline-flex",
                  darkHeader
                    ? "border-white/20 text-white/70"
                    : "border-line bg-paper text-muted",
                )}
              >
                Dashboard
              </span>
            ) : null}
          </div>

          <nav
            className={cn(
              "hidden items-center gap-1 rounded-full border p-1 backdrop-blur-md xl:flex",
              darkHeader
                ? "border-white/15 bg-white/10"
                : "border-line/70 bg-paper/55",
            )}
            aria-label="Navigasi utama"
          >
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={cn(
                  "type-action whitespace-nowrap rounded-full px-3.5 py-2 transition-colors",
                  isActive(item.href)
                    ? darkHeader
                      ? "bg-white text-black"
                      : "bg-primary text-on-primary"
                    : linkOverlayClass,
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-2.5 xl:flex">
            {hydrated && user ? (
              <>
                <span
                  className={cn(
                    "type-label inline-flex items-center gap-1 whitespace-nowrap rounded-full px-3 py-1.5 uppercase tracking-[0.1em]",
                    darkHeader
                      ? "bg-white/10 text-white"
                      : "bg-secondary text-accent",
                  )}
                >
                  {user.role === "admin" ? (
                    <ShieldCheck className="h-3 w-3" />
                  ) : null}
                  {roleLabel(user.role)}
                </span>
                <div
                  className={cn(
                    "flex items-center gap-2 rounded-full border p-1 pr-1.5",
                    darkHeader
                      ? "border-white/20 bg-white/10 text-white"
                      : "border-line bg-paper text-ink",
                  )}
                >
                  <span className="type-label flex h-8 w-8 items-center justify-center rounded-full bg-secondary text-primary-strong">
                    {user.name.trim().charAt(0).toUpperCase() || "U"}
                  </span>
                  <Link
                    href="/profil"
                    className="type-label max-w-[108px] truncate whitespace-nowrap hover:text-accent"
                    title="Profil saya"
                  >
                    {user.name}
                  </Link>
                  <Link
                    href={dashboardHref(user.role)}
                    className={cn(
                      "type-label inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-full px-2.5 text-xs font-bold uppercase tracking-[0.08em] transition-colors",
                      darkHeader
                        ? "bg-white/15 text-white hover:bg-white/25"
                        : "bg-secondary text-accent hover:bg-primary-soft",
                    )}
                  >
                    <LayoutDashboard className="h-3.5 w-3.5" />
                    Dashboard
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
                {DEMO_MODE ? demoDropdown : null}
                <Link
                  href="/masuk"
                  className={cn(
                    "lx-btn h-10 whitespace-nowrap px-4",
                    darkHeader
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

          <div className="flex items-center gap-2 xl:hidden">
            {hydrated && user ? (
              <Link
                href={dashboardHref(user.role)}
                className="type-label inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full bg-secondary px-3 text-xs font-bold uppercase tracking-[0.08em] text-accent"
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                Dashboard
              </Link>
            ) : null}
            <button
              type="button"
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-full border transition-colors",
                darkHeader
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
            "overflow-hidden border-t transition-[max-height,opacity] duration-300 xl:hidden",
            darkHeader
              ? "border-white/10 bg-night"
              : "border-line/70 bg-nav",
            open ? "max-h-[720px] opacity-100" : "max-h-0 opacity-0",
          )}
        >
          <nav
            className="mx-auto flex max-w-[1320px] flex-col gap-1 px-5 py-4"
            aria-label="Navigasi mobile"
          >
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={cn(
                  "type-action whitespace-nowrap rounded-xl px-3 py-2.5 transition-colors",
                  isActive(item.href)
                    ? "bg-active-nav text-accent"
                    : darkHeader
                      ? "text-white/80 hover:bg-white/10"
                      : "text-ink hover:bg-subtle",
                )}
              >
                {item.label}
              </Link>
            ))}

            {hydrated && user ? (
              <div className="mt-3 rounded-2xl border border-line bg-paper p-3 text-ink">
                <div className="flex items-center gap-2.5">
                  <span className="type-label flex h-9 w-9 items-center justify-center rounded-full bg-secondary text-primary-strong">
                    <UserRound className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{user.name}</p>
                    <p className="type-label truncate text-muted">
                      {roleLabel(user.role)}
                    </p>
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <Link
                    href={dashboardHref(user.role)}
                    onClick={() => setOpen(false)}
                    className="type-action inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-secondary text-accent"
                  >
                    <LayoutDashboard className="h-3.5 w-3.5" />
                    Dashboard
                  </Link>
                  <Link
                    href="/profil"
                    onClick={() => setOpen(false)}
                    className="type-action inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-line bg-paper text-ink"
                  >
                    <UserRound className="h-3.5 w-3.5" />
                    Profil
                  </Link>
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
                <button
                  type="button"
                  onClick={handleLogout}
                  className="type-action mt-2 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-danger-soft text-danger-text"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Keluar
                </button>
              </div>
            ) : (
              <>
                {DEMO_MODE ? (
                  <div className="mt-3 rounded-2xl border border-line bg-paper p-3 text-ink">
                    <p className="type-label px-1 text-muted">
                      Coba Demo
                    </p>
                    <div className="mt-2 grid grid-cols-3 gap-2">
                      {DEMO_ROLES.map((item) => (
                        <button
                          key={item.role}
                          type="button"
                          onClick={() => handleRoleLogin(item.role)}
                          className="type-action whitespace-nowrap rounded-xl border border-line bg-paper px-2 py-2 text-xs text-ink transition-colors hover:bg-secondary/40"
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={handleResetDemo}
                      className="type-action mt-2 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-xl border border-line text-xs text-muted transition-colors hover:bg-subtle hover:text-ink"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reset data demo
                    </button>
                  </div>
                ) : null}
                <Link
                  href="/masuk"
                  onClick={() => setOpen(false)}
                  className="type-action mt-2 inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-line bg-paper px-4 text-ink"
                >
                  <LogIn className="h-4 w-4" />
                  Masuk
                </Link>
                {!user ? (
                  <Link
                    href="/organizer/daftar"
                    onClick={() => setOpen(false)}
                    className="type-action mt-2 inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-primary px-4 text-on-primary"
                  >
                    Jadi organizer
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                ) : null}
              </>
            )}
          </nav>
        </div>
      </header>
    </div>
  );
}
