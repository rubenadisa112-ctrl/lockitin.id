import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  MapPin,
  ShieldCheck,
  Ticket as TicketIcon,
} from "lucide-react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { formatEventDate, formatEventTime } from "@/lib/utils";

type TicketPageProps = {
  params: Promise<{ code: string }>;
};

export const metadata: Metadata = {
  title: "Verifikasi e-tiket — lockitin.id",
  robots: { index: false, follow: false },
};

export default async function PublicTicketPage({ params }: TicketPageProps) {
  const { code } = await params;
  const normalized = code.trim().toUpperCase();
  if (!/^LK[A-Z0-9]{6,30}$/.test(normalized)) notFound();

  const supabase = createSupabaseAdminClient();
  if (!supabase) notFound();

  const { data: ticket } = await supabase
    .from("tickets")
    .select("id,event_id,ticket_code,attendee_name,checked_in_at,created_at")
    .eq("ticket_code", normalized)
    .maybeSingle<{
      id: string;
      event_id: string;
      ticket_code: string;
      attendee_name: string;
      checked_in_at: string | null;
      created_at: string;
    }>();
  if (!ticket) notFound();

  const { data: event } = await supabase
    .from("events")
    .select("slug,title,venue,area,date,time,end_time")
    .eq("id", ticket.event_id)
    .maybeSingle<{
      slug: string;
      title: string;
      venue: string;
      area: string;
      date: string;
      time: string;
      end_time: string;
    }>();

  const checkedIn = Boolean(ticket.checked_in_at);

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <div className="mx-auto max-w-[680px] px-5 pb-20 pt-10 sm:px-8">
          <div className="text-center">
            <span
              className={
                checkedIn
                  ? "inline-flex items-center gap-2 rounded-full bg-success-soft px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.13em] text-success-text"
                  : "inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.13em] text-accent"
              }
            >
              {checkedIn ? (
                <CheckCircle2 className="h-3.5 w-3.5" />
              ) : (
                <TicketIcon className="h-3.5 w-3.5" />
              )}
              {checkedIn ? "Tiket sudah check-in" : "E-tiket terverifikasi"}
            </span>
            <h1 className="mt-4 font-display text-[44px] leading-[0.94] tracking-[-0.03em] text-ink sm:text-[56px]">
              {event?.title ?? "Tiket lockitin"}
            </h1>
            <p className="mt-3 text-sm font-semibold text-muted">
              Atas nama <span className="font-bold text-ink">{ticket.attendee_name}</span>
            </p>
          </div>

          <div className="mt-8 overflow-hidden rounded-[30px] border border-line bg-paper shadow-[0_28px_68px_-44px_rgba(61,48,43,0.5)]">
            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-subtle px-3 py-1.5 font-mono text-[11px] font-bold tracking-[0.08em] text-accent">
                  {ticket.ticket_code}
                </span>
                <span className="rounded-full bg-subtle px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.1em] text-muted">
                  Order {ticket.id.slice(0, 8)}
                </span>
              </div>

              {event ? (
                <div className="mt-6 grid gap-3 text-sm sm:grid-cols-2">
                  <p className="flex items-start gap-2.5 text-ink/80">
                    <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                    <span>
                      <span className="font-bold text-ink">
                        {formatEventDate(`${event.date}T${event.time}:00+08:00`)}
                      </span>
                      <br />
                      {formatEventTime(
                        `${event.date}T${event.time}:00+08:00`,
                        event.end_time,
                      )}
                    </span>
                  </p>
                  <p className="flex items-start gap-2.5 text-ink/80">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                    <span>
                      <span className="font-bold text-ink">{event.venue}</span>
                      <br />
                      {event.area}, Bali
                    </span>
                  </p>
                </div>
              ) : null}

              <div
                className={
                  checkedIn
                    ? "mt-6 flex items-start gap-2.5 rounded-2xl bg-success-soft p-4 text-xs leading-5 text-success-text"
                    : "mt-6 flex items-start gap-2.5 rounded-2xl bg-subtle p-4 text-xs leading-5 text-muted"
                }
              >
                {checkedIn ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                ) : (
                  <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                )}
                <span>
                  {checkedIn
                    ? `Check-in tercatat pada ${new Intl.DateTimeFormat("id-ID", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      }).format(new Date(ticket.checked_in_at as string))} WITA.`
                    : "Tiket aktif dan belum digunakan. Tunjukkan halaman ini atau kode tiket ke organizer saat check-in."}
                </span>
              </div>

              <p className="mt-4 flex items-start gap-2 text-[11px] leading-5 text-muted">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
                Halaman ini hanya menampilkan data tiket yang kodenya kamu pegang. Jangan bagikan
                tautan atau kode tiket ke orang lain.
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            {event ? (
              <Link
                href={`/events/${event.slug}`}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-bold text-on-primary transition-all hover:-translate-y-0.5 hover:bg-primary-hover"
              >
                Lihat detail event
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : null}
            <Link
              href="/tiket"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-line bg-paper px-5 text-sm font-bold text-ink transition-colors hover:bg-subtle"
            >
              <TicketIcon className="h-4 w-4" />
              Buka tiket saya
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
