import { NextResponse } from "next/server";
import { apiErrorResponse, jsonNoStore, readJsonBody } from "@/lib/api";
import { requireOwnership, requireRoleApi } from "@/lib/auth";
import { checkInSchema } from "@/lib/schemas";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const user = await requireRoleApi(["organizer", "admin"]);
    const parsed = checkInSchema.safeParse(await readJsonBody(request));
    if (!parsed.success) {
      return NextResponse.json({ error: "Kode tiket tidak valid." }, { status: 400 });
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json(
        { error: "Konfigurasi Supabase belum tersedia." },
        { status: 503 },
      );
    }

    const code = parsed.data.code.toUpperCase();
    const { data: ticket, error: ticketError } = await supabase
      .from("tickets")
      .select("id,event_id,ticket_code,attendee_name,attendee_email,checked_in_at,created_at")
      .eq("ticket_code", code)
      .maybeSingle<{
        id: string;
        event_id: string;
        ticket_code: string;
        attendee_name: string;
        attendee_email: string;
        checked_in_at: string | null;
        created_at: string;
      }>();
    if (ticketError) {
      return NextResponse.json({ error: "Tiket gagal dicari." }, { status: 400 });
    }
    if (!ticket) {
      return NextResponse.json({ error: "Kode tiket tidak ditemukan." }, { status: 404 });
    }

    const { data: event } = await supabase
      .from("events")
      .select("id,organizer_id,title,venue,area,date,time")
      .eq("id", ticket.event_id)
      .maybeSingle<{
        id: string;
        organizer_id: string;
        title: string;
        venue: string;
        area: string;
        date: string;
        time: string;
      }>();
    if (!event) {
      return NextResponse.json({ error: "Event tiket tidak ditemukan." }, { status: 404 });
    }

    requireOwnership(user, { organizerId: event.organizer_id });

    if (ticket.checked_in_at) {
      return NextResponse.json(
        {
          error: `Tiket sudah check-in pada ${ticket.checked_in_at}.`,
          alreadyCheckedIn: true,
          ticket,
        },
        { status: 409 },
      );
    }

    const checkedInAt = new Date().toISOString();
    const { data: updated, error: updateError } = await supabase
      .from("tickets")
      .update({ checked_in_at: checkedInAt })
      .eq("id", ticket.id)
      .is("checked_in_at", null)
      .select("id,ticket_code,attendee_name,checked_in_at")
      .maybeSingle();
    if (updateError || !updated) {
      return NextResponse.json({ error: "Check-in gagal dicatat." }, { status: 409 });
    }

    return jsonNoStore({
      ok: true,
      ticket: updated,
      event,
    });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
