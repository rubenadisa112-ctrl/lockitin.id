"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useEffect, useId, useMemo, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock3,
  Loader2,
  LockKeyhole,
  LogIn,
  Mail,
  MapPin,
  MessageCircle,
  QrCode,
  ShieldCheck,
  Smartphone,
  Ticket,
  Timer,
  Users,
  XCircle,
} from "lucide-react";
import { useDemo } from "@/components/demo-provider";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import type { EventItem } from "@/lib/types";
import {
  cn,
  formatCountdown,
  formatEventDate,
  formatEventTime,
  formatIDR,
  getRemaining,
} from "@/lib/utils";

type Phase = "form" | "paying" | "success" | "expired";

type CheckoutClientProps = {
  event: EventItem;
  initialQty: number;
};

type TicketData = {
  orderId: string;
  tickets: Array<{ id: string; ticketCode: string }>;
};

export function CheckoutClient({ event, initialQty }: CheckoutClientProps) {
  const { user, openAuth } = useDemo();
  const quantity = initialQty;
  const subtotal = event.price * quantity;
  const total = subtotal;
  const isFree = event.price === 0;
  const loggedIn = Boolean(user);

  const [phase, setPhase] = useState<Phase>("form");
  const [secondsLeft, setSecondsLeft] = useState(300);
  const secondsLeftRef = useRef(300);
  const [lockId, setLockId] = useState<string | null>(null);
  const reactId = useId();
  const orderRef = useMemo(() => {
    const token = reactId.replace(/[^a-zA-Z0-9]/g, "").slice(-8).toUpperCase();
    return `KMP-${token || "DEMO"}`;
  }, [reactId]);
  const [ticket, setTicket] = useState<TicketData | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);
  const [remainingSeats, setRemainingSeats] = useState(
    Math.max(getRemaining(event) - quantity, 0),
  );
  const [error, setError] = useState("");
  const [form, setForm] = useState({ name: "", email: "", whatsapp: "" });

  useEffect(() => {
    if (!loggedIn) {
      openAuth("login", `/checkout/${event.slug}?qty=${quantity}`);
    }
  }, [event.slug, loggedIn, openAuth, quantity]);

  useEffect(() => {
    let active = true;
    let createdId: string | null = null;

    async function createLock() {
      if (!loggedIn) return;
      try {
        const response = await fetch("/api/seat-locks", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ eventId: event.id, quantity }),
        });

        if (!active) {
          const data = (await response.json().catch(() => null)) as { id?: string } | null;
          if (data?.id) {
            void fetch(`/api/seat-locks?id=${data.id}`, {
              method: "DELETE",
              keepalive: true,
            }).catch(() => {});
          }
          return;
        }

        if (!response.ok) {
          const data = (await response.json().catch(() => null)) as
            | { error?: string; remaining?: number }
            | null;
          if (data?.error === "Event tidak ditemukan.") {
            setLockId(null);
            setRemainingSeats(Math.max(getRemaining(event) - quantity, 0));
            secondsLeftRef.current = 300;
            setSecondsLeft(300);
            return;
          }
          setError(data?.error ?? "Kursi tidak tersedia.");
          setPhase("expired");
          return;
        }

        const data = (await response.json()) as {
          id: string;
          expiresAt: string;
          remaining: number;
        };
        createdId = data.id;
        const nextSeconds = Math.max(
          0,
          Math.ceil((new Date(data.expiresAt).getTime() - Date.now()) / 1000),
        );
        setLockId(data.id);
        setRemainingSeats(data.remaining);
        secondsLeftRef.current = nextSeconds;
        setSecondsLeft(nextSeconds);
      } catch {
        setLockId(null);
      }
    }

    void createLock();

    return () => {
      active = false;
      if (createdId) {
        void fetch(`/api/seat-locks?id=${createdId}`, {
          method: "DELETE",
          keepalive: true,
        }).catch(() => {});
      }
    };
  }, [event, loggedIn, quantity]);

  useEffect(() => {
    if (phase === "success" || phase === "expired" || !loggedIn) return;

    const timer = window.setInterval(() => {
      const next = Math.max(0, secondsLeftRef.current - 1);
      secondsLeftRef.current = next;
      setSecondsLeft(next);

      if (next === 0) {
        setPhase((current) =>
          current === "form" || current === "paying" ? "expired" : current,
        );
        setError("Waktu 5 menit habis. Kursi sudah dilepas otomatis.");
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [loggedIn, phase]);

  async function confirmReservation() {
    if (secondsLeftRef.current <= 0) {
      setPhase("expired");
      setError("Waktu pembayaran habis. Silakan amankan kursi ulang.");
      return;
    }

    setIsConfirming(true);
    setError("");

    try {
      if (!lockId) {
        setError("Kursi belum terkunci atau sudah dilepas. Silakan amankan kursi ulang.");
        return;
      }

      const response = await fetch("/api/seat-locks/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lockId,
          attendeeName: form.name.trim(),
          attendeeEmail: form.email.trim(),
          attendeePhone: form.whatsapp.trim(),
        }),
      });
      const data = (await response.json().catch(() => null)) as
        | {
            orderId?: string;
            tickets?: Array<{ id: string; ticketCode: string }>;
            error?: string;
          }
        | null;

      if (!response.ok) {
        setError(data?.error ?? "Pembayaran gagal dikonfirmasi.");
        if (response.status === 409) setPhase("expired");
        return;
      }

      if (!data?.orderId || !data.tickets?.length) {
        setError("E-tiket belum terbentuk. Muat ulang halaman lalu coba lagi.");
        return;
      }

      setTicket({
        orderId: data.orderId,
        tickets: data.tickets,
      });
      setPhase("success");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setError("Tidak dapat terhubung ke server. Status pembayaran belum berubah.");
    } finally {
      setIsConfirming(false);
    }
  }

  async function handleContinue(event_: FormEvent<HTMLFormElement>) {
    event_.preventDefault();
    setError("");

    if (!form.name.trim() || !form.email.trim() || !form.whatsapp.trim()) {
      setError("Lengkapi nama, email, dan nomor WhatsApp dulu.");
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(form.email)) {
      setError("Format email belum valid.");
      return;
    }

    if (isFree) {
      await confirmReservation();
      return;
    }

    setPhase("paying");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSimulatePayment() {
    await confirmReservation();
  }

  function updateForm(field: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  const qrisValue = `00020101021226670016COM.NOBUBANK.WWW0118${orderRef}5204581253033605802ID5911LOCKITIN.ID6007DENPASAR6304DEMO`;

  if (!user) {
    return (
      <>
        <SiteHeader />
        <main className="flex flex-1 items-center justify-center px-5 py-20">
          <div className="max-w-[480px] text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-subtle text-accent">
              <LogIn className="h-6 w-6" />
            </span>
            <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.16em] text-accent">
              Satu langkah lagi
            </p>
            <h1 className="mt-2 font-display text-[46px] leading-[0.94] tracking-[-0.03em] text-ink sm:text-[54px]">
              Masuk dulu untuk amankan kursimu.
            </h1>
            <p className="mx-auto mt-3 max-w-[420px] text-sm leading-6 text-muted">
              Kursi baru dikunci setelah kamu masuk dan memilih minat. Setelah itu kamu langsung
              kembali ke checkout ini.
            </p>
            <button
              type="button"
              onClick={() =>
                openAuth("login", `/checkout/${event.slug}?qty=${quantity}`)
              }
              className="mt-7 inline-flex h-12 items-center gap-2 rounded-full bg-primary px-5 text-sm font-bold text-on-primary transition-all hover:-translate-y-0.5 hover:bg-primary-hover"
            >
              <LogIn className="h-4 w-4" />
              Masuk untuk lanjut checkout
            </button>
          </div>
        </main>
        <SiteFooter />
      </>
    );
  }

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <div className="mx-auto max-w-[1120px] px-5 pb-20 pt-7 sm:px-8">
          {phase !== "success" ? (
            <Link
              href={`/events/${event.slug}`}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-muted transition-colors hover:text-ink"
            >
              <ArrowLeft className="h-4 w-4" />
              Kembali ke detail event
            </Link>
          ) : null}

          <div className="mt-5 flex items-center gap-1.5 overflow-x-auto pb-1 sm:gap-3">
            {[
              { label: "Pilih kursi", state: "done" },
              { label: "Data & bayar", state: phase === "success" ? "done" : "active" },
              { label: "E-tiket", state: phase === "success" ? "active" : "todo" },
            ].map((step, index) => (
              <div key={step.label} className="flex shrink-0 items-center gap-1.5 sm:gap-3">
                <span
                  className={cn(
                    "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-extrabold",
                    step.state === "done"
                      ? "bg-primary text-on-primary"
                      : step.state === "active"
                        ? "bg-primary text-on-primary"
                        : "bg-subtle text-muted",
                  )}
                >
                  {step.state === "done" ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : index + 1}
                </span>
                <span
                  className={cn(
                    "whitespace-nowrap text-[11px] font-bold sm:text-xs",
                    step.state === "todo" ? "text-muted" : "text-ink",
                  )}
                >
                  {step.label}
                </span>
                {index < 2 ? <span className="h-px w-3 bg-line sm:w-14" /> : null}
              </div>
            ))}
          </div>

          {phase === "success" && ticket ? (
            <SuccessView
              event={event}
              quantity={quantity}
              total={total}
              ticket={ticket}
              buyerName={form.name}
            />
          ) : phase === "expired" ? (
            <ExpiredView event={event} message={error} />
          ) : (
            <div className="mt-7 grid gap-6 lg:grid-cols-[minmax(0,1fr)_370px]">
              <div className="min-w-0">
                {phase === "form" ? (
                  <form onSubmit={handleContinue}>
                    <section className="rounded-[28px] border border-line bg-paper p-5 sm:p-7">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-accent">
                            Langkah 2 dari 3
                          </p>
                          <h1 className="mt-2 font-display text-[38px] leading-[0.95] tracking-[-0.02em] text-ink sm:text-[46px]">
                            Data peserta
                          </h1>
                        </div>
                        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-secondary text-accent">
                          <Ticket className="h-5 w-5" />
                        </span>
                      </div>

                      <div className="mt-6 grid gap-4 sm:grid-cols-2">
                        <label className="block sm:col-span-2">
                          <span className="text-xs font-bold text-ink">Nama lengkap</span>
                          <input
                            type="text"
                            required
                            autoComplete="name"
                            value={form.name}
                            onChange={(event_) => updateForm("name", event_.target.value)}
                            placeholder="Contoh: Ayu Lestari"
                            className="mt-2 h-12 w-full rounded-2xl border border-field-border bg-field px-4 text-sm font-medium text-ink outline-none transition-colors placeholder:text-muted focus:border-primary"
                          />
                        </label>
                        <label className="block">
                          <span className="text-xs font-bold text-ink">Email</span>
                          <input
                            type="email"
                            required
                            autoComplete="email"
                            value={form.email}
                            onChange={(event_) => updateForm("email", event_.target.value)}
                            placeholder="nama@email.com"
                            className="mt-2 h-12 w-full rounded-2xl border border-field-border bg-field px-4 text-sm font-medium text-ink outline-none transition-colors placeholder:text-muted focus:border-primary"
                          />
                        </label>
                        <label className="block">
                          <span className="text-xs font-bold text-ink">Nomor WhatsApp</span>
                          <input
                            type="tel"
                            required
                            autoComplete="tel"
                            value={form.whatsapp}
                            onChange={(event_) => updateForm("whatsapp", event_.target.value)}
                            placeholder="08xxxxxxxxxx"
                            className="mt-2 h-12 w-full rounded-2xl border border-field-border bg-field px-4 text-sm font-medium text-ink outline-none transition-colors placeholder:text-muted focus:border-primary"
                          />
                        </label>
                      </div>

                      <p className="mt-3 flex items-start gap-2 text-[11px] leading-5 text-muted">
                        <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
                        E-tiket dan pengingat acara dikirim ke email dan WhatsApp yang kamu isi.
                      </p>

                      {error ? (
                        <p className="mt-4 rounded-xl bg-danger-soft px-3.5 py-2.5 text-xs font-semibold text-danger-text">
                          {error}
                        </p>
                      ) : null}
                    </section>

                    <section className="mt-4 rounded-[28px] border border-line bg-paper p-5 sm:p-7">
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <h2 className="text-lg font-extrabold tracking-[-0.02em] text-ink">
                            {isFree ? "Reservasi gratis" : "Metode pembayaran"}
                          </h2>
                          <p className="mt-1 text-xs text-muted">
                            {isFree
                              ? "Event ini tidak butuh pembayaran. Reservasi langsung dikonfirmasi setelah data diisi."
                              : "Pembayaran diproses otomatis setelah QRIS discan."}
                          </p>
                        </div>
                        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-subtle text-accent">
                          {isFree ? (
                            <Ticket className="h-5 w-5" />
                          ) : (
                            <QrCode className="h-5 w-5" />
                          )}
                        </span>
                      </div>

                      {isFree ? (
                        <div className="mt-5 flex items-center gap-3 rounded-2xl border-2 border-primary bg-secondary/40 p-4">
                          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-paper text-accent">
                            <Ticket className="h-5 w-5" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-extrabold text-ink">
                              Konfirmasi langsung · Rp 0
                            </p>
                            <p className="mt-0.5 text-xs text-muted">
                              E-tiket terbit segera, tanpa QRIS dan tanpa biaya layanan.
                            </p>
                          </div>
                          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-on-primary">
                            <Check className="h-3.5 w-3.5" strokeWidth={3} />
                          </span>
                        </div>
                      ) : (
                        <div className="mt-5 flex items-center gap-3 rounded-2xl border-2 border-primary bg-secondary/40 p-4">
                          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-paper text-accent">
                            <Smartphone className="h-5 w-5" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-extrabold text-ink">
                              QRIS · Semua e-wallet & bank
                            </p>
                            <p className="mt-0.5 text-xs text-muted">
                              GoPay, OVO, DANA, ShopeePay, mobile banking
                            </p>
                          </div>
                          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-on-primary">
                            <Check className="h-3.5 w-3.5" strokeWidth={3} />
                          </span>
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={isConfirming}
                        className="mt-6 inline-flex h-13 w-full items-center justify-center gap-2 rounded-2xl bg-primary px-5 text-sm font-bold text-on-primary shadow-sm transition-all hover:-translate-y-0.5 hover:bg-primary-hover active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
                      >
                        {isConfirming ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Mengonfirmasi reservasi…
                          </>
                        ) : isFree ? (
                          <>
                            <CheckCircle2 className="h-4 w-4" />
                            Konfirmasi reservasi gratis
                            <ArrowRight className="h-4 w-4" />
                          </>
                        ) : (
                          <>
                            <LockKeyhole className="h-4 w-4" />
                            Lanjut bayar · {formatIDR(total)}
                            <ArrowRight className="h-4 w-4" />
                          </>
                        )}
                      </button>
                    </section>
                  </form>
                ) : (
                  <section className="rounded-[28px] border border-line bg-paper p-5 sm:p-7">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-accent">
                          Langkah 2 dari 3
                        </p>
                        <h1 className="mt-2 font-display text-[38px] leading-[0.95] tracking-[-0.02em] text-ink sm:text-[46px]">
                          {isFree ? "Konfirmasi reservasi" : "Scan QRIS untuk bayar"}
                        </h1>
                        <p className="mt-3 max-w-[460px] text-sm leading-6 text-muted">
                          {isFree
                            ? "Event ini gratis. Konfirmasi reservasi untuk menerbitkan e-tiket."
                            : "Gunakan aplikasi e-wallet atau mobile banking apa pun yang mendukung QRIS."}
                        </p>
                      </div>
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-secondary text-accent">
                        <QrCode className="h-5 w-5" />
                      </span>
                    </div>

                    <div className="mt-7 grid gap-6 sm:grid-cols-[220px_minmax(0,1fr)] sm:items-center">
                      <div className="mx-auto rounded-[26px] border border-line bg-white p-4 shadow-[0_18px_45px_-30px_rgba(61,48,43,0.4)]">
                        <QRCodeSVG
                          value={qrisValue}
                          size={188}
                          bgColor="#ffffff"
                          fgColor="#3d302b"
                          level="M"
                        />
                        <p className="mt-3 text-center text-[10px] font-bold uppercase tracking-[0.13em] text-[#75655c]">
                          {isFree ? "QR reservasi demo" : "QRIS demo"}
                        </p>
                      </div>

                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
                          Total bayar
                        </p>
                        <p className="mt-1 text-[38px] font-extrabold leading-none tracking-[-0.04em] text-ink">
                          {formatIDR(total)}
                        </p>
                        <p className="mt-2 text-xs font-semibold text-muted">
                          Ref {orderRef} · {quantity} peserta
                        </p>

                        <div className="mt-5 flex items-center gap-2 rounded-2xl bg-subtle px-4 py-3">
                          <Timer className="h-4 w-4 text-accent" />
                          <span className="text-xs font-bold text-ink">
                            Selesaikan dalam {formatCountdown(secondsLeft)}
                          </span>
                        </div>

                        {error ? (
                          <p className="mt-4 rounded-xl bg-danger-soft px-3.5 py-2.5 text-xs font-semibold text-danger-text">
                            {error}
                          </p>
                        ) : null}

                        <button
                          type="button"
                          onClick={handleSimulatePayment}
                          disabled={isConfirming}
                          className="mt-5 inline-flex h-13 w-full items-center justify-center gap-2 rounded-2xl bg-primary px-5 text-sm font-bold text-on-primary shadow-sm transition-all hover:-translate-y-0.5 hover:bg-primary-hover active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
                        >
                          {isConfirming ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" />
                              Mengonfirmasi pembayaran…
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="h-4 w-4" />
                              {isFree ? "Konfirmasi reservasi" : "Simulasikan pembayaran sukses"}
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => setPhase("form")}
                          disabled={isConfirming}
                          className="mt-3 inline-flex h-11 w-full items-center justify-center gap-2 rounded-2xl border border-line text-sm font-bold text-ink transition-colors hover:bg-subtle disabled:opacity-50"
                        >
                          <ArrowLeft className="h-4 w-4" />
                          Ubah data peserta
                        </button>
                      </div>
                    </div>

                    <div className="mt-7 rounded-2xl bg-subtle p-4 text-xs leading-5 text-muted">
                      <span className="font-bold text-ink">Mode prototipe:</span> QR di atas bukan
                      tagihan asli. Tombol simulasi memakai webhook pembayaran tiruan untuk
                      mengubah status lock menjadi e-tiket. Di produksi, langkah ini diganti
                      webhook QRIS dari payment gateway.
                    </div>
                  </section>
                )}

                <div className="mt-4 flex items-center gap-3 rounded-2xl border border-line bg-paper/70 px-4 py-3 text-[11px] leading-5 text-muted">
                  <LockKeyhole className="h-4 w-4 shrink-0 text-accent" />
                  Kursi kamu terkunci selama {formatCountdown(secondsLeft)}. Kalau waktu habis,
                  kursi dilepas otomatis dan tidak ada tagihan.
                </div>
              </div>

              <aside className="lg:sticky lg:top-24 lg:self-start">
                <OrderSummary
                  event={event}
                  quantity={quantity}
                  subtotal={subtotal}
                  total={total}
                  secondsLeft={secondsLeft}
                  remainingSeats={remainingSeats}
                />
              </aside>
            </div>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

function OrderSummary({
  event,
  quantity,
  subtotal,
  total,
  secondsLeft,
  remainingSeats,
}: {
  event: EventItem;
  quantity: number;
  subtotal: number;
  total: number;
  secondsLeft: number;
  remainingSeats: number;
}) {
  return (
    <div className="rounded-[28px] border border-line bg-paper p-5 shadow-[0_22px_55px_-40px_rgba(61,48,43,0.4)]">
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-muted">
          Ringkasan pesanan
        </p>
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold",
            secondsLeft <= 60 ? "bg-danger-soft text-danger-text" : "bg-subtle text-accent",
          )}
        >
          <Timer className="h-3 w-3" />
          {formatCountdown(secondsLeft)}
        </span>
      </div>

      <div className="mt-4 flex gap-3">
        <div className="relative h-[78px] w-[92px] shrink-0 overflow-hidden rounded-2xl bg-subtle">
          <Image src={event.image} alt={event.imageAlt} fill sizes="92px" className="object-cover" />
        </div>
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-accent">
            {event.category} · {event.area}
          </p>
          <h2 className="mt-1 line-clamp-2 text-[15px] font-extrabold leading-5 tracking-[-0.01em] text-ink">
            {event.title}
          </h2>
          <p className="mt-1 text-[11px] font-medium text-muted">{event.host.name}</p>
        </div>
      </div>

      <div className="mt-4 space-y-2 rounded-2xl bg-subtle p-3.5 text-xs">
        <p className="flex items-start gap-2 text-muted">
          <CalendarDays className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
          <span className="font-semibold text-ink">
            {formatEventDate(event.date)} · {formatEventTime(event.date, event.endTime)}
          </span>
        </p>
        <p className="flex items-start gap-2 text-muted">
          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
          <span className="font-semibold text-ink">
            {event.venue}, {event.area}
          </span>
        </p>
        <p className="flex items-start gap-2 text-muted">
          <Users className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
          <span className="font-semibold text-ink">
            {quantity} peserta · sisa {remainingSeats} kursi setelah lock ini
          </span>
        </p>
      </div>

      <div className="mt-5 space-y-2.5 text-sm">
        <div className="flex items-center justify-between gap-3 text-muted">
          <span>{event.price === 0 ? "Tiket gratis" : `Tiket × ${quantity}`}</span>
          <span className="font-semibold text-ink">
            {event.price === 0 ? "Rp 0" : formatIDR(subtotal)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-dashed border-line pt-3">
          <span className="font-bold text-ink">Total bayar</span>
          <span className="text-xl font-extrabold tracking-[-0.03em] text-ink">
            {formatIDR(total)}
          </span>
        </div>
      </div>

      <div className="mt-4 flex items-start gap-2 rounded-2xl bg-secondary/60 p-3.5 text-[11px] leading-5 text-accent">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
        {event.price === 0
          ? "Event gratis. Tidak ada pembayaran maupun biaya layanan."
          : "Tidak ada biaya tambahan untuk pembeli. Biaya platform dipotong dari payout organizer sesuai paketnya."}
      </div>
    </div>
  );
}

function SuccessView({
  event,
  quantity,
  total,
  ticket,
  buyerName,
}: {
  event: EventItem;
  quantity: number;
  total: number;
  ticket: TicketData;
  buyerName: string;
}) {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "") ?? "https://lockitin.id";
  const ticketUrl = (ticketCode: string) =>
    `${siteUrl}/t/${ticketCode}?order=${ticket.orderId}`;

  return (
    <div className="mx-auto mt-8 max-w-[760px]">
      <div className="text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary text-on-primary shadow-[0_0_0_8px_rgba(201,137,107,0.16)]">
          <CheckCircle2 className="h-7 w-7" />
        </span>
        <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.16em] text-accent">
          {event.price === 0 ? "Reservasi terkonfirmasi" : "Pembayaran terkonfirmasi"}
        </p>
        <h1 className="mt-2 font-display text-[44px] leading-[0.94] tracking-[-0.03em] text-ink sm:text-[58px]">
          Kursimu aman. Sampai ketemu!
        </h1>
        <p className="mx-auto mt-3 max-w-[520px] text-sm leading-6 text-muted">
          E-tiket sudah aktif untuk <span className="font-bold text-ink">{buyerName}</span>.
          Tunjukkan QR di bawah saat check-in di lokasi.
        </p>
      </div>

      <div className="relative mt-8 overflow-hidden rounded-[30px] border border-line bg-paper shadow-[0_28px_68px_-44px_rgba(61,48,43,0.5)]">
        <div className="grid md:grid-cols-[minmax(0,1fr)_230px]">
          <div className="p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-primary px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-on-primary">
                E-tiket aktif
              </span>
              <span className="rounded-full bg-subtle px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-accent">
                {quantity} peserta
              </span>
            </div>

            <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.15em] text-muted">
              {formatEventDate(event.date)} · {formatEventTime(event.date, event.endTime)}
            </p>
            <h2 className="mt-2 font-display text-[38px] leading-[0.95] tracking-[-0.02em] text-ink sm:text-[44px]">
              {event.title}
            </h2>

            <div className="mt-5 space-y-2.5 text-sm">
              <p className="flex items-start gap-2.5 text-ink/80">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                <span>
                  <span className="font-bold text-ink">{event.venue}</span>
                  <br />
                  {event.address}
                </span>
              </p>
              <p className="flex items-start gap-2.5 text-ink/80">
                <Users className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                <span>
                  <span className="font-bold text-ink">{event.host.name}</span> · {event.host.handle}
                </span>
              </p>
              <p className="flex items-start gap-2.5 text-ink/80">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                <span>E-tiket juga dikirim ke email dan WhatsApp.</span>
              </p>
            </div>

            <div className="mt-6 grid gap-3 border-t border-dashed border-line pt-5 sm:grid-cols-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
                  Order ID
                </p>
                <p className="mt-1 break-all text-xs font-extrabold text-ink">{ticket.orderId}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
                  Kode tiket ({ticket.tickets.length})
                </p>
                <div className="mt-1 grid gap-0.5">
                  {ticket.tickets.map((item) => (
                    <p key={item.id} className="font-mono text-xs font-extrabold text-ink">
                      {item.ticketCode}
                    </p>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
                  Total dibayar
                </p>
                <p className="mt-1 text-xs font-extrabold text-ink">{formatIDR(total)}</p>
              </div>
            </div>
          </div>

          <div className="relative flex flex-col items-center justify-center border-t-2 border-dashed border-line bg-subtle p-6 md:border-l-2 md:border-t-0">
            <span className="absolute -left-3 top-1/2 hidden h-6 w-6 -translate-y-1/2 rounded-full border border-line bg-cream md:block" />
            <span className="absolute -right-3 top-1/2 hidden h-6 w-6 -translate-y-1/2 rounded-full border border-line bg-cream md:block" />
            <div className="grid gap-4">
              {ticket.tickets.map((item, index) => (
                <div key={item.id} className="flex flex-col items-center">
                  <div className="rounded-[22px] bg-white p-3.5 shadow-sm">
                    <QRCodeSVG
                      value={ticketUrl(item.ticketCode)}
                      size={132}
                      bgColor="#ffffff"
                      fgColor="#3d302b"
                      level="M"
                    />
                  </div>
                  <p className="mt-2.5 text-center text-[10px] font-bold uppercase tracking-[0.13em] text-muted">
                    {ticket.tickets.length > 1
                      ? `Tiket ${index + 1} · scan saat check-in`
                      : "Scan saat check-in"}
                  </p>
                  <p className="mt-1 font-mono text-[10px] text-muted">{item.ticketCode}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-bold text-on-primary transition-all hover:-translate-y-0.5 hover:bg-primary-hover"
        >
          <Ticket className="h-4 w-4" />
          Simpan / print e-tiket
        </button>
        <Link
          href="/#discover"
          className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-line bg-paper px-5 text-sm font-bold text-ink transition-colors hover:bg-subtle"
        >
          Cari event lain
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <p className="mt-5 flex items-center justify-center gap-2 text-center text-[11px] text-muted">
        <MessageCircle className="h-3.5 w-3.5 text-accent" />
        Butuh bantuan? Balas pesan WhatsApp dari lockitin.id atau email halo@lockitin.id.
      </p>
    </div>
  );
}

function ExpiredView({ event, message }: { event: EventItem; message: string }) {
  return (
    <div className="mx-auto mt-10 max-w-[560px] rounded-[30px] border border-line bg-paper p-7 text-center shadow-[0_26px_65px_-45px_rgba(61,48,43,0.4)] sm:p-9">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-danger-soft text-danger-text">
        <XCircle className="h-7 w-7" />
      </span>
      <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.16em] text-danger-text">
        Kursi dilepas
      </p>
      <h1 className="mt-2 font-display text-[42px] leading-[0.95] tracking-[-0.02em] text-ink">
        Waktu 5 menitnya habis.
      </h1>
      <p className="mx-auto mt-3 max-w-[420px] text-sm leading-6 text-muted">
        {message || "Kursi sudah dilepas otomatis dan tidak ada tagihan."} Kalau kursi masih
        tersedia, kamu bisa langsung mengamankan kursi lagi.
      </p>
      <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
        <Link
          href={`/events/${event.slug}`}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-bold text-on-primary transition-all hover:-translate-y-0.5 hover:bg-primary-hover"
        >
          <LockKeyhole className="h-4 w-4" />
          Amankan kursi lagi
        </Link>
        <Link
          href="/#discover"
          className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-line bg-paper px-5 text-sm font-bold text-ink transition-colors hover:bg-subtle"
        >
          Lihat event lain
        </Link>
      </div>
      <p className="mt-6 inline-flex items-center gap-1.5 text-[11px] text-muted">
        <Clock3 className="h-3.5 w-3.5" />
        Timer berjalan sejak kursi dikunci, bukan sejak halaman dibuka.
      </p>
    </div>
  );
}
