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
            <span className="type-label inline-flex items-center gap-2 rounded-full border border-line bg-paper px-3 py-1.5 uppercase tracking-[0.13em] text-muted">
              <ScanLine className="h-3.5 w-3.5" />
              Scanner organizer
            </span>
            <h1 className="type-h1 mt-4 tracking-[-0.04em] text-ink">
              Check-in tamu, tanpa antre.
            </h1>
            <p className="type-support mx-auto mt-3 max-w-[500px] text-muted">
              Masukkan kode e-tiket peserta. Setiap tiket hanya bisa check-in satu kali dan hanya
              untuk event milik organizer yang berwenang.
            </p>
          </div>

          {result ? (
            <div className="mt-9 rounded-[20px] border border-line bg-paper p-6 text-center shadow-[0_1px_2px_rgba(0,0,0,0.04),0_18px_40px_-30px_rgba(0,0,0,0.18)] sm:p-8">
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-success-soft text-success-text shadow-[0_0_0_8px_rgba(76,175,122,0.14)]">
                <CheckCircle2 className="h-8 w-8" />
              </span>
              <p className="lx-eyebrow mt-5 text-success-text">
                Check-in berhasil
              </p>
              <h2 className="type-h2 mt-2 tracking-[-0.035em] text-ink">
                {result.name}
              </h2>
              <p className="type-support mt-2 tabular-nums text-muted">
                {result.ticketType} · {result.code}
              </p>

              <div className="type-support mt-6 grid gap-3 rounded-[12px] bg-subtle p-4 text-left sm:grid-cols-3">
                <div>
                  <p className="type-label uppercase tracking-[0.12em] text-muted">
                    Event
                  </p>
                  <p className="mt-1 font-extrabold text-ink">{result.eventTitle}</p>
                </div>
                <div>
                  <p className="type-label uppercase tracking-[0.12em] text-muted">
                    Waktu check-in
                  </p>
                  <p className="mt-1 font-extrabold tabular-nums text-ink">{result.time} WITA</p>
                </div>
                <div>
                  <p className="type-label uppercase tracking-[0.12em] text-muted">
                    Status payout
                  </p>
                  <p className="mt-1 font-semibold text-ink">Tahap 2 · H+2</p>
                </div>
              </div>

              <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={reset}
                  className="lx-btn lx-btn-primary h-12 px-5"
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
                  className="lx-btn h-12 justify-center border border-line bg-paper px-5 text-ink hover:bg-subtle"
                >
                  <MapPin className="h-4 w-4" />
                  Lihat lokasi
                </a>
              </div>
            </div>
          ) : (
            <div className="mt-9 grid gap-5 sm:grid-cols-[1fr_0.9fr]">
              <section className="rounded-[20px] border border-line bg-paper p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] sm:p-6">
                <div className="relative flex h-[220px] items-center justify-center overflow-hidden rounded-[14px] bg-inverse">
                  <div className="relative mb-6 flex h-32 w-32 items-center justify-center rounded-[18px] border-2 border-on-inverse/25">
                    <span className="absolute left-2 top-2 h-4 w-4 rounded-tl-lg border-l-2 border-t-2 border-on-inverse-accent" />
                    <span className="absolute right-2 top-2 h-4 w-4 rounded-tr-lg border-r-2 border-t-2 border-on-inverse-accent" />
                    <span className="absolute bottom-2 left-2 h-4 w-4 rounded-bl-lg border-b-2 border-l-2 border-on-inverse-accent" />
                    <span className="absolute bottom-2 right-2 h-4 w-4 rounded-br-lg border-b-2 border-r-2 border-on-inverse-accent" />
                    <div className="absolute inset-x-3 top-1/2 h-0.5 -translate-y-1/2 bg-on-inverse-accent shadow-[0_0_12px_rgba(255,255,255,0.35)]" />
                    <ScanLine className="h-10 w-10 text-on-inverse/75" />
                  </div>
                  <span className="type-label absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-on-inverse/10 px-3 py-1.5 uppercase tracking-[0.13em] text-on-inverse/75">
                    Verifikasi tiket server
                  </span>
                </div>

                <form onSubmit={handleSubmit} className="mt-5">
                  <label className="block">
                    <span className="type-label text-ink">Input kode tiket</span>
                    <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                      <input
                        type="text"
                        value={code}
                        onChange={(event) => setCode(event.target.value)}
                        placeholder="LK8F2A1C9D0E"
                        className="lx-input h-12 flex-1 px-4 font-bold uppercase tabular-nums tracking-[0.08em]"
                        aria-label="Kode tiket"
                      />
                      <button
                        type="submit"
                        disabled={loading}
                        className="lx-btn lx-btn-primary h-12 shrink-0 px-5"
                      >
                        <UserCheck className="h-4 w-4" />
                        {loading ? "Memeriksa…" : "Check-in"}
                      </button>
                    </div>
                  </label>
                  {error ? (
                    <p className="type-label mt-3 flex items-start gap-2 rounded-[8px] bg-danger-soft px-3.5 py-2.5 text-danger-text">
                      <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      {error}
                    </p>
                  ) : null}
                </form>
              </section>

              <aside className="rounded-[20px] border border-line bg-paper p-5 sm:p-6">
                <div className="flex items-center justify-between">
                  <p className="lx-eyebrow text-muted">
                    Event aktif
                  </p>
                  <span className="type-label inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-ink">
                    <span className="h-1.5 w-1.5 rounded-full bg-success-text" />
                    Live
                  </span>
                </div>
                {demoEvent ? (
                  <>
                    <h2 className="type-h3 mt-3 tracking-[-0.035em] text-ink">
                      {demoEvent.title}
                    </h2>
                    <p className="type-label mt-2 flex items-center gap-1.5 text-muted">
                      <MapPin className="h-3.5 w-3.5 text-muted" />
                      {demoEvent.venue}, {demoEvent.area}
                    </p>
                    <p className="type-label mt-1.5 flex items-center gap-1.5 tabular-nums text-muted">
                      <Clock3 className="h-3.5 w-3.5 text-muted" />
                      {formatEventDate(demoEvent.date)} ·{" "}
                      {formatEventTime(demoEvent.date, demoEvent.endTime)}
                    </p>

                    <div className="mt-5 grid grid-cols-2 gap-3">
                      <div className="rounded-[12px] bg-subtle p-3.5">
                        <p className="type-label uppercase tracking-[0.12em] text-muted">
                          Terjual
                        </p>
                        <p className="font-body mt-1 text-[1.5rem] font-semibold tracking-[-0.03em] tabular-nums text-ink">
                          {demoEvent.sold}
                          <span className="ml-0.5 text-sm font-normal text-muted">/{demoEvent.capacity}</span>
                        </p>
                      </div>
                      <div className="rounded-[12px] bg-subtle p-3.5">
                        <p className="type-label uppercase tracking-[0.12em] text-muted">
                          Rate
                        </p>
                        <p className="font-body mt-1 text-[1.5rem] font-semibold tracking-[-0.03em] tabular-nums text-ink">
                          {demoEvent.checkInRate}%
                        </p>
                      </div>
                    </div>

                    <div className="type-label mt-4 flex items-center gap-2 tabular-nums text-muted">
                      <Ticket className="h-3.5 w-3.5 text-muted" />
                      {demoEvent.capacity} kursi · {demoEvent.area}
                    </div>
                  </>
                ) : (
                  <p className="type-support mt-3 text-muted">Belum ada event live.</p>
                )}

                <div className="type-support mt-5 rounded-[12px] bg-subtle p-4 text-muted">
                  <p className="flex items-start gap-2">
                    <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink" />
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
