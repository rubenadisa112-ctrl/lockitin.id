"use client";

import { FormEvent, useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock3,
  MapPin,
  QrCode,
  ScanLine,
  ShieldCheck,
  Ticket,
  UserCheck,
  XCircle,
} from "lucide-react";
import { useDemo } from "@/components/demo-provider";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { formatEventDate, formatEventTime } from "@/lib/utils";

type CheckInResult = {
  code: string;
  name: string;
  ticketType: string;
  time: string;
  eventTitle: string;
  eventVenue: string;
};

export default function CheckInPage() {
  const { events, activeOrganizerId } = useDemo();
  const liveEvents = useMemo(
    () =>
      events.filter(
        (event) =>
          event.status === "live" && event.organizerId === activeOrganizerId,
      ),
    [activeOrganizerId, events],
  );
  const demoEvent = liveEvents[0];
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CheckInResult | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const value = code.trim().toUpperCase();

    if (value.length < 5) {
      setError("Kode tiket terlalu pendek. Masukkan kode e-tiket dari peserta.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/check-in", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: value }),
      });
      const data = (await response.json().catch(() => null)) as
        | {
            error?: string;
            ticket?: { ticket_code: string; attendee_name: string; checked_in_at: string };
            event?: { title: string; venue: string; area: string };
          }
        | null;
      if (!response.ok || !data?.ticket || !data.event) {
        setError(data?.error ?? "Check-in gagal. Coba lagi.");
        return;
      }
      setResult({
        code: data.ticket.ticket_code,
        name: data.ticket.attendee_name,
        ticketType: "Tiket reguler",
        time: new Intl.DateTimeFormat("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
        }).format(new Date(data.ticket.checked_in_at)),
        eventTitle: data.event.title,
        eventVenue: `${data.event.venue}, ${data.event.area}`,
      });
    } catch {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setCode("");
    setResult(null);
    setError("");
  }

  return (
    <>
      <SiteHeader variant="dashboard" />
      <main className="flex-1">
        <div className="mx-auto max-w-[760px] px-5 pb-20 pt-9 sm:px-8">
          <div className="text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-paper px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.13em] text-accent">
              <ScanLine className="h-3.5 w-3.5" />
              Scanner organizer
            </span>
            <h1 className="mt-4 font-display text-[48px] leading-[0.92] tracking-[-0.03em] text-ink sm:text-[60px]">
              Check-in tamu, tanpa antre.
            </h1>
            <p className="mx-auto mt-3 max-w-[500px] text-sm leading-6 text-muted">
              Masukkan kode e-tiket peserta. Setiap tiket hanya bisa check-in satu kali dan hanya
              untuk event milik organizer yang berwenang.
            </p>
          </div>

          {result ? (
            <div className="mt-9 rounded-[30px] border border-primary/20 bg-paper p-6 text-center shadow-[0_28px_70px_-45px_rgba(61,48,43,0.45)] sm:p-8">
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-success-soft text-success-text shadow-[0_0_0_8px_rgba(76,175,122,0.14)]">
                <CheckCircle2 className="h-8 w-8" />
              </span>
              <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.16em] text-success-text">
                Check-in berhasil
              </p>
              <h2 className="mt-2 font-display text-[42px] leading-none tracking-[-0.02em] text-ink">
                {result.name}
              </h2>
              <p className="mt-2 text-sm font-semibold text-muted">
                {result.ticketType} · {result.code}
              </p>

              <div className="mt-6 grid gap-3 rounded-2xl bg-subtle p-4 text-left text-xs sm:grid-cols-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
                    Event
                  </p>
                  <p className="mt-1 font-extrabold text-ink">{result.eventTitle}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
                    Waktu check-in
                  </p>
                  <p className="mt-1 font-extrabold text-ink">{result.time} WITA</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
                    Status payout
                  </p>
                  <p className="mt-1 font-extrabold text-accent">H+1 terbuka</p>
                </div>
              </div>

              <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={reset}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-bold text-on-primary transition-all hover:-translate-y-0.5 hover:bg-primary-hover"
                >
                  <QrCode className="h-4 w-4" />
                  Check-in tiket berikutnya
                </button>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    result.eventVenue,
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-line bg-paper px-5 text-sm font-bold text-ink transition-colors hover:bg-subtle"
                >
                  <MapPin className="h-4 w-4" />
                  Lihat lokasi
                </a>
              </div>
            </div>
          ) : (
            <div className="mt-9 grid gap-5 sm:grid-cols-[1fr_0.9fr]">
              <section className="rounded-[30px] border border-line bg-paper p-5 shadow-[0_24px_60px_-45px_rgba(61,48,43,0.45)] sm:p-6">
                <div className="relative flex h-[220px] items-center justify-center overflow-hidden rounded-[24px] bg-inverse">
                  <div className="dot-grid absolute inset-0 opacity-20" />
                  <div className="relative mb-6 flex h-32 w-32 items-center justify-center rounded-[26px] border-2 border-on-inverse/25">
                    <span className="absolute left-2 top-2 h-4 w-4 rounded-tl-lg border-l-2 border-t-2 border-on-inverse-accent" />
                    <span className="absolute right-2 top-2 h-4 w-4 rounded-tr-lg border-r-2 border-t-2 border-on-inverse-accent" />
                    <span className="absolute bottom-2 left-2 h-4 w-4 rounded-bl-lg border-b-2 border-l-2 border-on-inverse-accent" />
                    <span className="absolute bottom-2 right-2 h-4 w-4 rounded-br-lg border-b-2 border-r-2 border-on-inverse-accent" />
                    <div className="absolute inset-x-3 top-1/2 h-0.5 -translate-y-1/2 bg-on-inverse-accent shadow-[0_0_14px_rgba(201,137,107,0.7)]" />
                    <ScanLine className="h-10 w-10 text-on-inverse/75" />
                  </div>
                  <span className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-on-inverse/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.13em] text-on-inverse/75">
                    Verifikasi tiket server
                  </span>
                </div>

                <form onSubmit={handleSubmit} className="mt-5">
                  <label className="block">
                    <span className="text-xs font-bold text-ink">Input kode tiket</span>
                    <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                      <input
                        type="text"
                        value={code}
                        onChange={(event) => setCode(event.target.value)}
                        placeholder="LK8F2A1C9D0E"
                        className="h-12 flex-1 rounded-2xl border border-field-border bg-field px-4 font-mono text-sm font-semibold uppercase tracking-[0.08em] text-ink outline-none transition-colors placeholder:text-muted focus:border-primary"
                        aria-label="Kode tiket"
                      />
                      <button
                        type="submit"
                        disabled={loading}
                        className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-2xl bg-primary px-5 text-sm font-bold text-on-primary transition-all hover:-translate-y-0.5 hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
                      >
                        <UserCheck className="h-4 w-4" />
                        {loading ? "Memeriksa…" : "Check-in"}
                      </button>
                    </div>
                  </label>
                  {error ? (
                    <p className="mt-3 flex items-start gap-2 rounded-xl bg-danger-soft px-3.5 py-2.5 text-xs font-semibold text-danger-text">
                      <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      {error}
                    </p>
                  ) : null}
                </form>
              </section>

              <aside className="rounded-[30px] border border-line bg-paper p-5 sm:p-6">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-accent">
                    Event aktif
                  </p>
                  <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-[10px] font-bold text-accent">
                    <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                    Live
                  </span>
                </div>
                {demoEvent ? (
                  <>
                    <h2 className="mt-3 font-display text-[32px] leading-none tracking-[-0.02em] text-ink">
                      {demoEvent.title}
                    </h2>
                    <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-muted">
                      <MapPin className="h-3.5 w-3.5 text-accent" />
                      {demoEvent.venue}, {demoEvent.area}
                    </p>
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-muted">
                      <Clock3 className="h-3.5 w-3.5 text-accent" />
                      {formatEventDate(demoEvent.date)} ·{" "}
                      {formatEventTime(demoEvent.date, demoEvent.endTime)}
                    </p>

                    <div className="mt-5 grid grid-cols-2 gap-3">
                      <div className="rounded-2xl bg-subtle p-3.5">
                        <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
                          Terjual
                        </p>
                        <p className="mt-1 text-2xl font-extrabold tracking-[-0.03em] text-ink">
                          {demoEvent.sold}
                          <span className="text-sm text-muted">/{demoEvent.capacity}</span>
                        </p>
                      </div>
                      <div className="rounded-2xl bg-secondary p-3.5">
                        <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-primary-strong">
                          Rate
                        </p>
                        <p className="mt-1 text-2xl font-extrabold tracking-[-0.03em] text-accent">
                          {demoEvent.checkInRate}%
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center gap-2 text-[11px] font-semibold text-muted">
                      <Ticket className="h-3.5 w-3.5 text-accent" />
                      {demoEvent.capacity} kursi · {demoEvent.area}
                    </div>
                  </>
                ) : (
                  <p className="mt-3 text-sm text-muted">Belum ada event live.</p>
                )}

                <div className="mt-5 rounded-2xl bg-subtle p-4 text-[11px] leading-5 text-muted">
                  <p className="flex items-start gap-2">
                    <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
                    Server memeriksa kepemilikan event dan menolak scan ganda dengan status
                    “sudah check-in”.
                  </p>
                </div>
              </aside>
            </div>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
