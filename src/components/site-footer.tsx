import Link from "next/link";
import { ArrowUpRight, AtSign, Mail, MapPin } from "lucide-react";
import { Logo } from "@/components/logo";

const footerLinks = [
  {
    title: "Jelajahi",
    links: [
      { label: "Semua event", href: "/#discover" },
      { label: "Event gratis", href: "/#discover" },
      { label: "Live cooking", href: "/?category=Live%20cooking#discover" },
      { label: "Seni & budaya", href: "/?category=Seni%20%26%20Budaya#discover" },
    ],
  },
  {
    title: "Untuk organizer",
    links: [
      { label: "Jadi organizer", href: "/organizer/daftar" },
      { label: "Dashboard organizer", href: "/organizer" },
      { label: "Paket & booster", href: "/organizer#paket" },
      { label: "Status KYC", href: "/organizer#kyc" },
    ],
  },
  {
    title: "Platform",
    links: [
      { label: "Cara kerja", href: "/#how-it-works" },
      { label: "Tiket saya", href: "/tiket" },
      { label: "Check-in organizer", href: "/check-in" },
      { label: "Tanya jawab", href: "/#faq" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-nav">
      <div className="mx-auto max-w-[1240px] px-5 py-14 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_2fr]">
          <div className="max-w-sm">
            <Logo tone="dark" />
            <p className="type-support mt-5 text-muted">
              Ruang ketemu untuk micro-event, komunitas, dan orang-orang baik di Bali. Pilih
              minatmu, amankan kursi, lalu datang bawa rasa penasaran.
            </p>
            <div className="type-support mt-6 flex items-center gap-3 text-ink">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-subtle text-accent">
                <MapPin className="h-4 w-4" />
              </span>
              Denpasar · Renon · Sanur · Canggu · Ubud
            </div>
            <div className="mt-4 flex items-center gap-2">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line text-ink transition-colors hover:bg-subtle"
                aria-label="Instagram lockitin.id"
              >
                <AtSign className="h-4 w-4" />
              </a>
              <a
                href="mailto:halo@lockitin.id"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line text-ink transition-colors hover:bg-subtle"
                aria-label="Email lockitin.id"
              >
                <Mail className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div className="grid gap-8 sm:grid-cols-3">
            {footerLinks.map((group) => (
              <div key={group.title}>
                <h3 className="type-label uppercase tracking-[0.16em] text-muted">
                  {group.title}
                </h3>
                <ul className="mt-3 space-y-2.5">
                  {group.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="type-action group inline-flex items-center gap-1 text-ink/80 transition-colors hover:text-ink"
                      >
                        {link.label}
                        <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition-all group-hover:opacity-100" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="type-support mt-12 flex flex-col gap-3 border-t border-line pt-6 text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 lockitin.id. Prototipe platform micro-event lokal Bali.</p>
          <div className="flex flex-wrap gap-4">
            <Link href="/syarat" className="hover:text-ink">
              Syarat & ketentuan
            </Link>
            <Link href="/privasi" className="hover:text-ink">
              Privasi
            </Link>
            <Link href="/refund" className="hover:text-ink">
              Kebijakan refund
            </Link>
            <span>Dibuat untuk komunitas lokal.</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
