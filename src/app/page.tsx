import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Bell,
  CalendarCheck,
  Check,
  ChevronRight,
  CircleDollarSign,
  Download,
  LifeBuoy,
  LockKeyhole,
  QrCode,
  ScanLine,
  ShieldCheck,
  Sparkles,
  WalletCards,
} from "lucide-react";
import { DiscoverClient } from "@/components/discover-client";
import { HomeBanner } from "@/components/home-banner";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getAppData } from "@/lib/db";
import { TRUST_LEVELS } from "@/lib/payouts";
import { PLANS, SERVICE_FEE_PER_TICKET, formatPlanRate, planOrder } from "@/lib/plans";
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
  const liveEvents = events.filter((event) => event.status === "live");
  const heroEvent = featuredEvents[0] ?? liveEvents[0] ?? events[0];
  const remaining = getRemaining(heroEvent);
  const storyImage =
    liveEvents.find((event) => event.id !== heroEvent.id) ?? heroEvent;
  const organizerImage =
    liveEvents.find(
      (event) => event.id !== heroEvent.id && event.id !== storyImage.id,
    ) ?? storyImage;
  const closingImage =
    liveEvents.find(
      (event) =>
        event.id !== heroEvent.id &&
        event.id !== storyImage.id &&
        event.id !== organizerImage.id,
    ) ?? organizerImage;

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <section className="relative bg-night px-3 pt-3 sm:px-5 sm:pt-5">
          <div className="relative mx-auto min-h-[700px] max-w-[1360px] overflow-hidden rounded-[24px] border border-white/10 bg-paper sm:min-h-[760px] sm:rounded-[32px] lg:min-h-[790px]">
            <Image
              src={heroEvent.image}
              alt={heroEvent.imageAlt}
              fill
              preload
              sizes="(max-width: 1440px) 100vw, 1360px"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/50 to-black/20" />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/15 to-black/55" />

            <p
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-[112px] select-none text-center font-head text-[4rem] font-semibold uppercase leading-[0.8] tracking-[-0.07em] text-white/[0.11] sm:top-[120px] sm:text-[8rem] lg:text-[12rem] xl:text-[16rem]"
            >
              Lockitin
            </p>

            <div className="relative flex min-h-[700px] flex-col p-5 pb-6 pt-28 sm:min-h-[760px] sm:p-8 sm:pt-32 lg:min-h-[790px] lg:p-12 lg:pt-36">
              <div className="mt-auto grid items-end gap-10 lg:grid-cols-[minmax(0,1fr)_250px]">
                <div className="max-w-[760px] animate-rise-in">
                  <p className="lx-eyebrow text-white/65">Micro-events di Bali</p>
                  <h1 className="type-hero mt-4 tracking-[-0.045em] text-white">
                    Ketemu orang baru.
                    <br />
                    Tanpa drama.
                  </h1>
                  <p className="type-body mt-6 max-w-[540px] text-white/70">
                    Kelas masak, lari pagi, film club, sampai sarapan founder di Denpasar,
                    Renon, Sanur, Canggu, dan Ubud. Masuk, pilih minat, biar acara yang cocok
                    yang datang ke kamu.
                  </p>

                  <div className="mt-8 flex flex-wrap items-center gap-3">
                    <Link
                      href="#discover"
                      className="lx-btn lx-btn-white h-12 px-5"
                    >
                      Jelajahi event
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      href={`/events/${heroEvent.slug}`}
                      className="lx-btn lx-btn-outline-white h-12 px-5"
                    >
                      Lihat event unggulan
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  </div>

                  <p className="type-label mt-5 flex items-center gap-2 text-white/60">
                    <BadgeCheck className="h-4 w-4" />
                    Host terverifikasi, kursi real-time, tanpa transfer manual.
                  </p>
                </div>

                <div className="hidden flex-col gap-3 lg:flex">
                  {[
                    { value: "20–35", label: "kursi per micro-event" },
                    { value: "Rp 2.000", label: "biaya layanan flat" },
                    { value: "5 menit", label: "seat lock sebelum bayar" },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-[16px] border border-white/15 bg-black/35 p-4 backdrop-blur-md"
                    >
                      <p className="font-body text-[1.75rem] font-bold leading-[1.2] tracking-[-0.03em] tabular-nums text-white">
                        {stat.value}
                      </p>
                      <p className="type-label mt-2 text-white/60">{stat.label}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="type-label mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4 uppercase tabular-nums tracking-[0.16em] text-white/55">
                <span>Lockitin · sejak 2024</span>
                <span>
                  {heroEvent.area} · {formatEventDate(heroEvent.date)} · sisa {remaining}{" "}
                  kursi
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-line bg-cream">
          <div className="mx-auto grid max-w-[1320px] grid-cols-2 gap-x-4 gap-y-7 px-5 py-9 sm:px-8 lg:grid-cols-4 lg:py-10">
            {[
              { value: "9", label: "Kategori minat untuk personalisasi" },
              { value: "5", label: "Area: Denpasar, Renon, Sanur, Canggu, Ubud" },
              { value: "1.200+", label: "Orang Bali sudah lockitin" },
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
                <p className="font-body text-[1.75rem] font-bold leading-[1.2] tracking-[-0.03em] tabular-nums text-ink">
                  {stat.value}
                </p>
                <p className="type-label mt-2 max-w-[190px] text-muted">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section
          id="discover"
          data-track="light"
          className="scroll-mt-20 border-b border-line bg-cream text-ink"
        >
          <div className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 sm:py-20 lg:py-24">
            <DiscoverClient
              initialQuery={query}
              initialArea={area}
              initialCategory={category}
            />
          </div>
        </section>

        <section
          id="how-it-works"
          className="scroll-mt-20 border-b border-line bg-cream"
        >
          <div className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 sm:py-20 lg:py-24">
            <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:gap-14">
              <div>
                <p className="lx-eyebrow text-muted">Cara kerja</p>
                <h2 className="type-h2 mt-4 max-w-[560px] tracking-[-0.04em] text-ink">
                  Dari scroll ke ketemu, cuma tiga langkah.
                </h2>
                <p className="type-body mt-5 max-w-[520px] text-muted">
                  Kami menghilangkan bagian paling melelahkan dari mencari komunitas: DM yang
                  tidak dibalas, transfer manual, dan kursi yang ternyata sudah penuh.
                </p>
                <Link
                  href="#discover"
                  className="lx-btn lx-btn-outline mt-7 h-11 px-5"
                >
                  Lihat semua event
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <figure className="relative overflow-hidden rounded-[24px] border border-line bg-paper">
                <div className="relative aspect-[5/4]">
                  <Image
                    src={storyImage.image}
                    alt={storyImage.imageAlt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 620px"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                </div>
                <figcaption className="absolute bottom-5 left-5 w-[172px] rounded-[16px] border border-white/20 bg-white p-4 text-black shadow-[0_18px_40px_-20px_rgba(0,0,0,0.55)]">
                  <p className="type-label uppercase tracking-[0.14em] text-black/50">
                    Alur singkat
                  </p>
                  <p className="font-body mt-1 text-[1.75rem] font-bold leading-[1.2] tracking-[-0.03em] tabular-nums text-black">
                    01—03
                  </p>
                  <p className="type-label mt-2 text-black/60">
                    Pilih event, amankan kursi, lalu check-in QR di lokasi.
                  </p>
                </figcaption>
              </figure>
            </div>

            <div className="mt-10 grid gap-4 md:grid-cols-3">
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
                    className="rounded-[16px] border border-line bg-paper p-5 sm:p-6"
                  >
                    <div className="flex items-center justify-between">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-subtle text-ink">
                        <Icon className="h-4.5 w-4.5" strokeWidth={1.5} />
                      </span>
                      <span className="type-label font-body tabular-nums tracking-[0.16em] text-muted">
                        {step.number}
                      </span>
                    </div>
                    <h3 className="type-h3 mt-6 tracking-[-0.02em] text-ink">
                      {step.title}
                    </h3>
                    <p className="type-support mt-2 text-muted">{step.body}</p>
                  </div>
                );
              })}
            </div>

            <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-[16px] border border-line bg-paper p-5 sm:flex-row sm:items-center sm:p-6">
              <div className="flex items-start gap-3">
                <WalletCards
                  className="mt-0.5 h-5 w-5 shrink-0 text-shade-300"
                  strokeWidth={1.5}
                />
                <p className="type-support max-w-[760px] text-shade-300">
                  Pembeli membayar harga tiket ditambah biaya layanan flat Rp2.000 per tiket
                  berbayar. Komisi platform dipotong dari payout organizer: Gratis 3%, Pro 2%,
                  atau Business 1,5%, tanpa biaya minimum.
                </p>
              </div>
              <Link
                href="/organizer#paket"
                className="lx-btn lx-btn-outline h-11 shrink-0 px-5"
              >
                Lihat paket organizer
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>

        <HomeBanner />

        <section id="organizer" className="scroll-mt-20 border-b border-line bg-cream">
          <div className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 sm:py-20 lg:py-24">
            <div className="grid items-center gap-10 lg:grid-cols-[1fr_1fr] lg:gap-14">
              <div>
                <p className="lx-eyebrow text-muted">Untuk organizer</p>
                <h2 className="type-h2 mt-4 max-w-[560px] tracking-[-0.04em] text-ink">
                  Fokus bikin acara. Rekap biar sistem yang urus.
                </h2>
                <p className="type-body mt-5 max-w-[540px] text-muted">
                  Mulai dari paket gratis, lalu naik saat komunitasmu tumbuh. Komisi transparan
                  dipotong dari tiket, biaya layanan pembeli tetap flat Rp2.000 per tiket
                  berbayar, dan pencairan mengikuti level kepercayaan—bukan paket langganan.
                </p>

                <div className="mt-8 grid gap-x-8 gap-y-5 sm:grid-cols-2">
                  {[
                    {
                      icon: CircleDollarSign,
                      title: "Komisi sesuai paket",
                      body: "Gratis 3%, Pro 2%, Business 1,5% tanpa biaya minimum. Pembeli membayar biaya layanan flat Rp2.000 per tiket berbayar; event gratis dan tiket refund bebas biaya.",
                    },
                    {
                      icon: CalendarCheck,
                      title: "Highlight & banner",
                      body: "Paket Gratis tanpa booster. Pro dapat 1 highlight gratis per bulan; Business dapat 2 highlight, 1 banner, dan target minat tambahan untuk iklan.",
                    },
                    {
                      icon: Bell,
                      title: "Pengingat otomatis ke peserta",
                      body: "Pro dan Business bisa mengirim pengingat peserta dari dashboard agar tingkat kehadiran tetap tinggi.",
                    },
                    {
                      icon: Download,
                      title: "Ekspor laporan",
                      body: "Paket Business dapat mengunduh rekap penjualan dan check-in untuk evaluasi acara.",
                    },
                    {
                      icon: LifeBuoy,
                      title: "Bantuan prioritas",
                      body: "Organizer Business mendapat penanda bantuan prioritas untuk kebutuhan operasional acara.",
                    },
                    {
                      icon: QrCode,
                      title: "Check-in QR otomatis",
                      body: "Scan e-tiket peserta untuk mencatat kehadiran dan membuka Tahap 2 di H+2.",
                    },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <div key={item.title}>
                        <div className="flex items-center gap-2.5">
                          <Icon className="h-4 w-4 text-shade-300" strokeWidth={1.5} />
                          <h3 className="type-h3 text-ink">{item.title}</h3>
                        </div>
                        <p className="type-support mt-2 text-muted">{item.body}</p>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-9 flex flex-wrap gap-3">
                  <Link
                    href="/organizer/new"
                    className="lx-btn lx-btn-primary h-12 px-5"
                  >
                    Jadi organizer
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/organizer"
                    className="lx-btn lx-btn-outline h-12 px-5"
                  >
                    Lihat dashboard demo
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              <figure className="relative overflow-hidden rounded-[24px] border border-line bg-paper">
                <div className="relative aspect-[5/4]">
                  <Image
                    src={organizerImage.image}
                    alt={organizerImage.imageAlt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 620px"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                </div>
                <figcaption className="absolute bottom-5 left-5 w-[208px] rounded-[16px] border border-white/20 bg-white p-4 text-black shadow-[0_18px_40px_-20px_rgba(0,0,0,0.55)]">
                  <p className="type-label uppercase tracking-[0.14em] text-black/50">
                    Payout organizer
                  </p>
                  <p className="font-body mt-1 text-[1.75rem] font-bold leading-[1.2] tracking-[-0.03em] tabular-nums text-black">
                    H-2 / H+2
                  </p>
                  <p className="type-label mt-2 text-black/60">
                    Tahap 1 sesuai level kepercayaan. Tahap 2 setelah check-in QR.
                  </p>
                </figcaption>
                <div className="type-label absolute right-5 top-5 flex items-center gap-2 rounded-full border border-white/20 bg-black/45 px-3 py-1.5 uppercase tracking-[0.12em] text-white backdrop-blur-md">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Check-in QR
                </div>
              </figure>
            </div>
          </div>
        </section>

        <section id="paket" className="scroll-mt-20 border-b border-line bg-cream">
          <div className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 sm:py-20 lg:py-24">
            <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
              <div>
                <p className="lx-eyebrow text-muted">Paket & kepercayaan</p>
                <h2 className="type-h2 mt-4 max-w-[560px] tracking-[-0.04em] text-ink">
                  Tiga paket, satu skala kepercayaan yang tidak bisa dibeli.
                </h2>
              </div>
              <p className="type-support max-w-[560px] text-muted lg:justify-self-end">
                Biaya layanan pembeli flat {formatIDR(SERVICE_FEE_PER_TICKET)} per tiket
                berbayar. Komisi organizer dipotong dari harga tiket. Pencairan ditentukan
                level kepercayaan berdasarkan riwayat acara, check-in, rating, dan sengketa.
              </p>
            </div>

            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {planOrder.map((name) => {
                const item = PLANS[name];
                return (
                  <div
                    key={name}
                    className={
                      name === "Pro"
                        ? "flex flex-col rounded-[20px] border border-white/35 bg-paper p-6"
                        : "flex flex-col rounded-[20px] border border-line bg-paper p-6"
                    }
                  >
                    <div className="flex items-center justify-between">
                      <p className="lx-eyebrow text-muted">{name}</p>
                      {name === "Pro" ? (
                        <span className="type-label rounded-full bg-white px-2.5 py-1 uppercase tracking-[0.1em] text-black">
                          Populer
                        </span>
                      ) : null}
                    </div>
                    <p className="font-body mt-5 text-[1.75rem] font-bold leading-[1.2] tracking-[-0.03em] tabular-nums text-ink">
                      {item.price === 0 ? "Gratis" : formatIDR(item.price)}
                    </p>
                    <p className="type-label mt-2 text-muted">
                      {item.price === 0 ? "selamanya" : "per bulan"}
                    </p>
                    <p className="type-support mt-4 text-muted">{item.tagline}</p>

                    <div className="type-label mt-5 grid grid-cols-2 gap-4 border-t border-line pt-4 tabular-nums">
                      <div>
                        <p className="uppercase tracking-[0.1em] text-muted">
                          Komisi
                        </p>
                        <p className="mt-1 text-sm font-semibold text-ink">
                          {formatPlanRate(item.rate)}
                        </p>
                      </div>
                      <div>
                        <p className="uppercase tracking-[0.1em] text-muted">
                          Kuota booster
                        </p>
                        <p className="mt-1 text-sm font-semibold text-ink">
                          {item.highlightQuota} highlight
                          {item.bannerQuota > 0 ? ` + ${item.bannerQuota} banner` : ""}
                        </p>
                      </div>
                    </div>

                    <ul className="mt-5 space-y-2.5 border-t border-line pt-5">
                      {item.features.slice(0, 5).map((feature) => (
                        <li
                          key={feature}
                          className="type-support flex items-start gap-2.5 text-shade-300"
                        >
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-white" strokeWidth={2.5} />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 rounded-[20px] border border-line bg-paper p-5 sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="lx-eyebrow text-muted">Level kepercayaan</p>
                  <h3 className="type-h3 mt-2 max-w-[600px] tracking-[-0.02em] text-ink">
                    Pencairan bertahap untuk melindungi pembeli dan organizer
                  </h3>
                </div>
                <span className="lx-tag border-line text-muted">Simulasi</span>
              </div>
              <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0">
                {([0, 1, 2, 3] as const).map((level, index) => {
                  const rule = TRUST_LEVELS[level];
                  return (
                    <div
                      key={level}
                      className={
                        index > 0
                          ? "lg:border-l lg:border-line lg:pl-5"
                          : "lg:pr-5"
                      }
                    >
                      <p className="type-label text-ink">{rule.label}</p>
                      <p className="type-support mt-1.5 text-muted">
                        {rule.requirement}
                      </p>
                      <p className="type-label mt-3 tabular-nums text-ink">
                        Tahap 1 {rule.stage1Percent}% · {rule.stage1CapLabel}
                      </p>
                      <p className="type-support mt-1 text-muted">
                        Tahap 2 di H+2 setelah check-in QR dan tanpa sengketa terbuka.
                      </p>
                    </div>
                  );
                })}
              </div>
              <p className="type-support mt-6 border-t border-line pt-4 text-muted">
                Tahap 1 cair di H-2 dengan persentase sesuai level kepercayaan (30–60% dana
                bersih; Level 0 maks. Rp5.000.000); Tahap 2 cair di H+2 setelah check-in QR.
                Tiket yang terjual setelah H-2 masuk Tahap 2. Langganan tidak membeli
                kepercayaan. Detail aturan ada di{" "}
                <Link href="/syarat" className="font-semibold text-ink underline underline-offset-4">
                  Syarat & Ketentuan
                </Link>
                .
              </p>
            </div>
          </div>
        </section>

        <section id="faq" className="scroll-mt-20 bg-cream">
          <div className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 sm:py-20 lg:py-24">
            <div className="grid gap-10 lg:grid-cols-[0.75fr_1.25fr] lg:gap-16">
              <div>
                <p className="lx-eyebrow text-muted">Tanya jawab</p>
                <h2 className="type-h2 mt-4 max-w-[400px] tracking-[-0.04em] text-ink">
                  Biar tidak ada kejutan di tengah jalan.
                </h2>
                <p className="type-support mt-5 max-w-[360px] text-muted">
                  Masih ada pertanyaan lain? Kirim ke{" "}
                  <a href="mailto:halo@lockitin.id" className="font-semibold text-ink underline underline-offset-4">
                    halo@lockitin.id
                  </a>
                  .
                </p>
              </div>

              <div className="border-t border-line">
                {[
                  {
                    q: "Bagaimana biaya platform dihitung?",
                    a: "Pembeli membayar harga tiket ditambah biaya layanan flat Rp2.000 per tiket berbayar. Event gratis dan tiket yang direfund bebas biaya layanan. Komisi organizer dipotong dari nilai tiket: Gratis 3%, Pro 2%, dan Business 1,5%, tanpa biaya minimum.",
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
                    a: "Di prototipe ini ledger dan pencairan disimulasikan. Jadwal pencairan sama untuk semua paket: Tahap 1 di H-2 memakai persentase sesuai level kepercayaan (Level 0 20%, Level 1 40%, Level 2 50%, Level 3 60%) dari dana bersih yang sudah terkumpul, dengan plafon per acara (Level 0 maks. Rp2.000.000, Level 1 Rp3.000.000, Level 2 Rp5.000.000, Level 3 Rp7.500.000). Tahap 2 di H+2 mencairkan seluruh sisa dana bersih setelah check-in QR tercatat dan tidak ada sengketa terbuka. Tiket yang terjual setelah H-2 masuk Tahap 2. Dana yang belum cair ditahan bila event batal, ada sengketa terbuka, atau check-in kosong. Langganan tidak mengubah jadwal pencairan, persentase pencairan, atau level kepercayaan.",
                  },
                  {
                    q: "Apakah event gratis juga perlu e-tiket?",
                    a: "Ya. Reservasi kursi tetap diperlukan supaya kapasitas akurat dan check-in bisa dicatat, tetapi tidak ada pembayaran maupun biaya layanan.",
                  },
                ].map((item) => (
                  <details key={item.q} className="group border-b border-line py-6">
                    <summary className="type-action flex cursor-pointer list-none items-center justify-between gap-4 text-ink">
                      {item.q}
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-line text-shade-300 transition-transform group-open:rotate-45">
                        +
                      </span>
                    </summary>
                    <p className="type-support mt-3 max-w-[680px] text-muted">{item.a}</p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="bg-cream px-3 pb-3 sm:px-5 sm:pb-5">
          <div className="relative mx-auto max-w-[1360px] overflow-hidden rounded-[24px] border border-line bg-paper sm:rounded-[32px]">
            <Image
              src={closingImage.image}
              alt={closingImage.imageAlt}
              fill
              sizes="(max-width: 1440px) 100vw, 1360px"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-black/25" />
            <div className="relative grid gap-8 p-6 py-14 sm:p-10 sm:py-16 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:p-14">
              <div>
                <p className="lx-eyebrow text-white/65">Mulai dari sini</p>
                <h2 className="type-h2 mt-4 max-w-[680px] tracking-[-0.04em] text-white">
                  Siap bikin acara berikutnya?
                </h2>
                <p className="type-support mt-5 max-w-[540px] text-white/70">
                  Buat event, atur kapasitas dan tiket, lalu biarkan peserta menemukanmu lewat
                  rekomendasi minat dan halaman Discover.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 lg:justify-end">
                <Link
                  href="/organizer/new"
                  className="lx-btn lx-btn-white h-12 px-5"
                >
                  Buat event
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/organizer/daftar"
                  className="lx-btn lx-btn-outline-white h-12 px-5"
                >
                  Jadi organizer
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
