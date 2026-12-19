import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CalendarCheck,
  ChevronRight,
  CircleDollarSign,
  Clock3,
  LockKeyhole,
  QrCode,
  ScanLine,
  ShieldCheck,
  Sparkles,
  WalletCards,
} from "lucide-react";
import { DiscoverClient } from "@/components/discover-client";
import { HeroSearch } from "@/components/hero-search";
import { HomeBanner } from "@/components/home-banner";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getAppData } from "@/lib/db";
import {
  formatEventDate,
  formatIDR,
  getRemaining,
} from "@/lib/utils";

type HomeProps = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function Home({ searchParams }: HomeProps) {
  const params = await searchParams;
  const query = firstParam(params.q) ?? "";
  const area = firstParam(params.area) ?? "Semua area";
  const category = firstParam(params.category) ?? "Semua";

  const { events } = await getAppData();
  const featuredEvents = events.filter(
    (event) => event.status === "live" && event.featured,
  );
  const heroEvent = featuredEvents[0] ?? events.find((event) => event.status === "live");
  const remaining = getRemaining(heroEvent);

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <section className="paper-noise relative overflow-hidden border-b border-line">
          <div className="dot-grid absolute inset-x-0 bottom-0 h-56 opacity-50 [mask-image:linear-gradient(to_top,black,transparent)]" />
          <div className="relative mx-auto grid max-w-[1240px] items-center gap-14 px-5 pb-16 pt-12 sm:px-8 lg:grid-cols-[1.04fr_0.96fr] lg:pb-20 lg:pt-16">
            <div className="animate-rise-in">
              <div className="inline-flex items-center gap-2 rounded-full border border-line bg-paper/85 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.13em] text-accent shadow-sm backdrop-blur">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
                </span>
                Bali · 20–35 kursi per event
              </div>

              <h1 className="mt-6 max-w-[660px] font-display text-[58px] leading-[0.9] tracking-[-0.035em] text-ink sm:text-[76px] lg:text-[88px]">
                Ketemu orang baru.
                <br />
                <span className="relative inline-block italic text-accent">
                  Tanpa drama.
                  <svg
                    viewBox="0 0 380 18"
                    className="absolute -bottom-2 left-0 h-3 w-full text-accent"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M4 11.5C75 4.5 146 3.5 214 7.5C273 11 320 10.5 376 5.5"
                      stroke="currentColor"
                      strokeWidth="5"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h1>

              <p className="mt-8 max-w-[500px] text-[17px] leading-8 text-muted">
                Kelas masak, lari pagi, film club, sampai sarapan founder di Denpasar, Renon,
                Sanur, Canggu, dan Ubud. Masuk, pilih minat, biar acara yang cocok yang datang
                ke kamu.
              </p>

              <HeroSearch />

              <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs text-muted">
                <span className="font-semibold text-ink/70">Lagi dicari:</span>
                <Link
                  href="/?category=Wellness#discover"
                  className="rounded-full bg-paper px-2.5 py-1 font-semibold text-accent transition-colors hover:bg-secondary"
                >
                  yoga pagi
                </Link>
                <Link
                  href="/?category=Live+cooking#discover"
                  className="rounded-full bg-paper px-2.5 py-1 font-semibold text-accent transition-colors hover:bg-secondary"
                >
                  live cooking
                </Link>
                <Link
                  href="/?category=Seni+%26+Budaya#discover"
                  className="rounded-full bg-paper px-2.5 py-1 font-semibold text-accent transition-colors hover:bg-secondary"
                >
                  clay date
                </Link>
                <Link
                  href="/?category=Musik#discover"
                  className="rounded-full bg-paper px-2.5 py-1 font-semibold text-accent transition-colors hover:bg-secondary"
                >
                  vinyl night
                </Link>
              </div>

              <div className="mt-9 flex flex-wrap items-center gap-4">
                <div className="flex -space-x-2">
                  {[
                    { initials: "AR", color: "#A45D45" },
                    { initials: "DW", color: "#8C4F3A" },
                    { initials: "NP", color: "#7F3F2E" },
                    { initials: "KS", color: "#3D302B" },
                  ].map((person) => (
                    <span
                      key={person.initials}
                      className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-cream text-[10px] font-extrabold text-on-inverse"
                      style={{ backgroundColor: person.color }}
                    >
                      {person.initials}
                    </span>
                  ))}
                  <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-cream bg-inverse text-[10px] font-extrabold text-on-inverse">
                    +1k
                  </span>
                </div>
                <div>
                  <p className="text-xs font-bold text-ink">1.200+ orang Bali udah lockitin</p>
                  <p className="mt-0.5 flex items-center gap-1 text-[11px] text-muted">
                    <BadgeCheck className="h-3.5 w-3.5 text-accent" />
                    Host terverifikasi, kursi real-time
                  </p>
                </div>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-[520px] animate-rise-in lg:max-w-none">
              <div className="relative ml-auto w-[88%] rotate-[2.5deg] rounded-[32px] border border-line bg-paper p-3 shadow-[0_30px_70px_-40px_rgba(61,48,43,0.5)] sm:w-[84%]">
                <div className="relative aspect-[4/5] overflow-hidden rounded-[24px]">
                  <Image
                    src={heroEvent.image}
                    alt={heroEvent.imageAlt}
                    fill
                    preload
                    sizes="(max-width: 1024px) 80vw, 430px"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-inverse/85 via-inverse/10 to-transparent" />
                  <div className="absolute left-4 right-4 top-4 flex items-center justify-between">
                    <span className="rounded-full bg-paper/90 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.13em] text-ink backdrop-blur">
                      {heroEvent.badge}
                    </span>
                    <span className="rounded-full bg-primary px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.13em] text-on-primary">
                      {heroEvent.category}
                    </span>
                  </div>
                  <div className="absolute inset-x-4 bottom-4 text-on-inverse">
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-on-inverse/75">
                      {heroEvent.area} · {formatEventDate(heroEvent.date)}
                    </p>
                    <h2 className="mt-1.5 font-display text-[34px] leading-[0.95]">
                      {heroEvent.title}
                    </h2>
                    <div className="mt-4 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-on-inverse/65">
                          Mulai dari
                        </p>
                        <p className="text-lg font-extrabold">{formatIDR(heroEvent.price)}</p>
                      </div>
                      <Link
                        href={`/events/${heroEvent.slug}`}
                        className="inline-flex h-10 items-center gap-1.5 rounded-full bg-paper px-4 text-xs font-bold text-ink transition-transform hover:-translate-y-0.5"
                      >
                        Lihat event
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>

              <div className="animate-float-soft absolute -left-1 bottom-20 w-[210px] rounded-2xl border border-line bg-paper p-3.5 shadow-[0_20px_45px_-25px_rgba(61,48,43,0.4)] sm:-left-5">
                <div className="flex items-center justify-between">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary-soft text-accent">
                    <LockKeyhole className="h-4 w-4" />
                  </span>
                  <span className="rounded-full bg-subtle px-2 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-accent">
                    Live lock
                  </span>
                </div>
                <p className="mt-2.5 text-xs font-bold text-ink">Kursi terkunci 04:58</p>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-subtle">
                  <div className="h-full w-[72%] rounded-full bg-primary" />
                </div>
                <p className="mt-2 text-[10px] leading-4 text-muted">
                  Sisa {remaining} dari {heroEvent.capacity} kursi
                </p>
              </div>

              <div className="absolute -right-1 top-8 hidden w-[190px] rounded-2xl border border-line bg-paper p-3.5 shadow-[0_20px_45px_-25px_rgba(61,48,43,0.4)] sm:block">
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-secondary text-accent">
                    <ShieldCheck className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[11px] font-extrabold text-ink">Zero double-book</p>
                    <p className="text-[9px] text-muted">Kursi dikunci otomatis</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-line bg-paper">
          <div className="mx-auto grid max-w-[1240px] grid-cols-2 gap-x-4 gap-y-6 px-5 py-8 sm:px-8 lg:grid-cols-4">
            {[
              { value: "9", label: "Kategori minat untuk personalisasi" },
              { value: "20–35", label: "Kursi per micro-event aktif" },
              { value: "Rp 0", label: "Biaya tambahan untuk pembeli" },
              { value: "5 menit", label: "Seat lock sebelum bayar" },
            ].map((stat, index) => (
              <div
                key={stat.label}
                className={
                  index > 0
                    ? "border-line pl-4 sm:pl-6 lg:border-l lg:pl-8"
                    : "lg:pr-4"
                }
              >
                <p className="font-display text-[36px] leading-none tracking-[-0.03em] text-ink sm:text-[44px]">
                  {stat.value}
                </p>
                <p className="mt-2 max-w-[150px] text-xs font-medium leading-5 text-muted">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </section>

        <HomeBanner />

        <section className="mx-auto max-w-[1240px] px-5 py-16 sm:px-8 sm:py-20">
          <DiscoverClient
            initialQuery={query}
            initialArea={area}
            initialCategory={category}
          />
        </section>

        <section id="how-it-works" className="scroll-mt-20 bg-inverse text-on-inverse">
          <div className="mx-auto max-w-[1240px] px-5 py-16 sm:px-8 sm:py-20">
            <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-on-inverse-accent">
                  Cara kerja
                </p>
                <h2 className="mt-3 max-w-[440px] font-display text-[44px] leading-[0.95] tracking-[-0.02em] sm:text-[56px]">
                  Dari scroll ke ketemu, cuma tiga langkah.
                </h2>
              </div>
              <p className="max-w-[520px] text-[15px] leading-7 text-on-inverse/70 lg:justify-self-end">
                Kami menghilangkan bagian paling melelahkan dari mencari komunitas: DM yang
                tidak dibalas, transfer manual, dan kursi yang ternyata sudah penuh.
              </p>
            </div>

            <div className="mt-12 grid gap-4 md:grid-cols-3">
              {[
                {
                  number: "01",
                  icon: Sparkles,
                  title: "Pilih event yang cocok",
                  body: "Filter berdasarkan area, kategori, tanggal, dan harga. Masuk dan pilih minat untuk membuka rekomendasi “Untukmu” serta label “Cocok untukmu”.",
                },
                {
                  number: "02",
                  icon: LockKeyhole,
                  title: "Amankan kursi 5 menit",
                  body: "Klik Amankan Kursi, kuota publik langsung berkurang. Event berbayar lanjut ke QRIS simulasi; event gratis langsung terkonfirmasi setelah data peserta diisi.",
                },
                {
                  number: "03",
                  icon: ScanLine,
                  title: "Datang & check-in QR",
                  body: "Tunjukkan e-tiket di lokasi. Check-in tercatat otomatis sebagai bukti acara berjalan dan mempercepat pencairan organizer.",
                },
              ].map((step) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.number}
                    className="rounded-[26px] border border-on-inverse/15 bg-on-inverse/[0.06] p-6 transition-colors hover:bg-on-inverse/[0.1]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-display text-[38px] leading-none text-on-inverse/40">
                        {step.number}
                      </span>
                      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-on-inverse/10 text-on-inverse-accent">
                        <Icon className="h-5 w-5" />
                      </span>
                    </div>
                    <h3 className="mt-8 text-xl font-extrabold tracking-[-0.02em] text-on-inverse">
                      {step.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-6 text-on-inverse/65">{step.body}</p>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-[24px] bg-primary-soft px-5 py-5 text-ink sm:flex-row sm:items-center sm:px-7">
              <div className="flex items-start gap-3">
                <WalletCards className="mt-0.5 h-5 w-5 shrink-0" />
                <p className="text-sm font-bold leading-6">
                  Pembeli cukup membayar harga tiket. Biaya platform dipotong dari payout
                  organizer: Starter 6%, Pro 4%, atau Business 2,5% dengan minimum sesuai paket.
                </p>
              </div>
              <Link
                href="/organizer#paket"
                className="inline-flex shrink-0 items-center gap-1.5 text-sm font-extrabold underline decoration-2 underline-offset-4"
              >
                Lihat paket organizer
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>

        <section className="border-b border-line bg-paper">
          <div className="mx-auto grid max-w-[1240px] items-center gap-12 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[0.95fr_1.05fr]">
            <div className="relative order-2 lg:order-1">
              <div className="relative aspect-[5/4] overflow-hidden rounded-[30px] border border-line shadow-[0_26px_65px_-42px_rgba(61,48,43,0.5)]">
                <Image
                  src={events[1].image}
                  alt={events[1].imageAlt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 520px"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-inverse/70 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 rounded-2xl bg-paper/95 p-4 backdrop-blur">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
                        Payout berikutnya · H-2
                      </p>
                      <p className="mt-1 text-xl font-extrabold text-ink">Rp 1.750.000</p>
                    </div>
                    <span className="rounded-full bg-secondary px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-accent">
                      50% milestone
                    </span>
                  </div>
                </div>
              </div>
              <div className="absolute -right-2 -top-5 hidden w-[190px] rounded-2xl border border-line bg-paper p-3.5 shadow-lg sm:block">
                <p className="text-[10px] font-bold uppercase tracking-[0.13em] text-muted">
                  Check-in rate
                </p>
                <div className="mt-1.5 flex items-end gap-2">
                  <span className="font-display text-[38px] leading-none text-accent">92%</span>
                  <span className="mb-1 text-[10px] font-bold text-accent">+12%</span>
                </div>
              </div>
            </div>

            <div className="order-1 lg:order-2">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-accent">
                Untuk organizer
              </p>
              <h2 className="mt-3 max-w-[540px] font-display text-[44px] leading-[0.95] tracking-[-0.02em] text-ink sm:text-[56px]">
                Fokus bikin acara. Rekap biar sistem yang urus.
              </h2>
              <p className="mt-5 max-w-[520px] text-[15px] leading-7 text-muted">
                Mulai dari paket gratis, lalu naik saat komunitasmu tumbuh. Fee transparan
                dipotong dari tiket, dashboard real-time, dan booster untuk menjangkau audiens
                baru tanpa spamming.
              </p>

              <div className="mt-7 grid gap-4 sm:grid-cols-2">
                {[
                  {
                    icon: CircleDollarSign,
                    title: "Fee sesuai paket",
                    body: "Starter 6% (min. Rp2.000), Pro 4% (min. Rp1.500), Business 2,5% (min. Rp1.000). Dipotong dari harga tiket, bukan ditambahkan ke pembeli.",
                  },
                  {
                    icon: CalendarCheck,
                    title: "Highlight & banner",
                    body: "Paket Pro dapat 1 highlight gratis. Business dapat 2 highlight, 1 banner, dan target minat tambahan untuk iklan.",
                  },
                  {
                    icon: QrCode,
                    title: "Check-in QR otomatis",
                    body: "Scan e-tiket peserta untuk mencatat kehadiran dan membuka pencairan.",
                  },
                  {
                    icon: Clock3,
                    title: "Anti double-booking",
                    body: "Seat lock lima menit dengan auto-release menjaga kapasitas tetap akurat.",
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.title} className="rounded-2xl border border-line bg-subtle p-4">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-secondary text-accent">
                        <Icon className="h-4 w-4" />
                      </span>
                      <h3 className="mt-3 text-sm font-extrabold text-ink">{item.title}</h3>
                      <p className="mt-1 text-xs leading-5 text-muted">{item.body}</p>
                    </div>
                  );
                })}
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/organizer/new"
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-primary px-5 text-sm font-bold text-on-primary transition-all hover:-translate-y-0.5 hover:bg-primary-hover"
                >
                  Jadi organizer
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/organizer"
                  className="inline-flex h-12 items-center gap-2 rounded-full border border-line bg-paper px-5 text-sm font-bold text-ink transition-colors hover:bg-subtle"
                >
                  Lihat dashboard demo
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section id="faq" className="scroll-mt-20 mx-auto max-w-[1240px] px-5 py-16 sm:px-8 sm:py-20">
          <div className="grid gap-10 lg:grid-cols-[0.75fr_1.25fr]">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-accent">
                Tanya jawab
              </p>
              <h2 className="mt-3 max-w-[380px] font-display text-[44px] leading-[0.95] tracking-[-0.02em] text-ink sm:text-[52px]">
                Biar tidak ada kejutan di tengah jalan.
              </h2>
              <p className="mt-4 max-w-[360px] text-sm leading-6 text-muted">
                Masih ada pertanyaan lain? Kirim ke{" "}
                <a href="mailto:halo@lockitin.id" className="font-bold text-accent underline">
                  halo@lockitin.id
                </a>
                .
              </p>
            </div>

            <div className="divide-y divide-line rounded-[28px] border border-line bg-paper px-5 sm:px-7">
              {[
                {
                  q: "Bagaimana biaya platform dihitung?",
                  a: "Di demo ini biaya diserap organizer: dipotong dari nilai tiket, bukan ditambahkan ke pembeli. Starter 6% dengan minimum Rp2.000, Pro 4% dengan minimum Rp1.500, dan Business 2,5% dengan minimum Rp1.000. Event gratis bebas biaya.",
                },
                {
                  q: "Kenapa perlu masuk dan memilih minat?",
                  a: "Login demo cukup dengan nama, email, dan minimal satu minat. Setelah masuk, filter “Untukmu” aktif otomatis, acara yang cocok diberi label “Cocok untukmu”, dan banner hanya menampilkan iklan yang relevan dengan minatmu.",
                },
                {
                  q: "Apa yang terjadi kalau pembayaran telat?",
                  a: "Kursi dikunci selama 5 menit. Jika pembayaran masuk setelah timer habis tetapi kursi belum diambil orang lain, sistem tetap mengonfirmasi. Jika kursi sudah terisi, dana dikembalikan penuh. Event gratis dikonfirmasi langsung setelah data peserta diisi.",
                },
                {
                  q: "Bagaimana dana organizer dicairkan?",
                  a: "Di prototipe ini ledger dan pencairan disimulasikan. Organizer terverifikasi menerima 50% dana di H-2 dan 50% sisanya di H+1 setelah acara, dengan fee paket sudah dipotong dari nilai tiket.",
                },
                {
                  q: "Apakah event gratis juga perlu e-tiket?",
                  a: "Ya. Reservasi kursi tetap diperlukan supaya kapasitas akurat dan check-in bisa dicatat, tetapi tidak ada pembayaran maupun biaya layanan.",
                },
              ].map((item) => (
                <details key={item.q} className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-extrabold text-ink">
                    {item.q}
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-subtle text-accent transition-transform group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 max-w-[680px] text-sm leading-6 text-muted">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
