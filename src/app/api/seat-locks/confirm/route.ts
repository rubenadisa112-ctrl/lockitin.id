import { NextResponse } from "next/server";
import { apiErrorResponse, jsonNoStore, readJsonBody } from "@/lib/api";
import { requireRoleApi } from "@/lib/auth";
import { seatLockConfirmSchema } from "@/lib/schemas";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    await requireRoleApi(["user", "organizer", "admin"]);
    const parsed = seatLockConfirmSchema.safeParse(await readJsonBody(request));
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Data peserta dan lockId wajib valid." },
        { status: 400 },
      );
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json(
        { error: "Konfigurasi Supabase belum tersedia." },
        { status: 503 },
      );
    }

    const { data, error } = await supabase.rpc("confirm_seat_lock", {
      p_lock_id: parsed.data.lockId,
      p_attendee_name: parsed.data.attendeeName,
      p_attendee_email: parsed.data.attendeeEmail,
      p_attendee_phone: parsed.data.attendeePhone,
    });

    if (error) {
      const message = error.message || "Pembayaran gagal dikonfirmasi.";
      const status = message.includes("kedaluwarsa") || message.includes("tidak ditemukan")
        ? 409
        : message === "AUTH_REQUIRED"
          ? 401
          : 400;
      return NextResponse.json({ error: message }, { status });
    }

    const result = data as {
      orderId: string;
      tickets: Array<{ id: string; ticketCode: string }>;
      quantity: number;
      subtotal?: number;
      serviceFee?: number;
      total?: number;
      organizerCommission?: number;
    };

    return jsonNoStore({
      orderId: result.orderId,
      quantity: result.quantity,
      tickets: result.tickets,
      subtotal: result.subtotal ?? null,
      serviceFee: result.serviceFee ?? null,
      total: result.total ?? null,
      organizerCommission: result.organizerCommission ?? null,
      ticketCode: result.tickets[0]?.ticketCode ?? "",
      ticketCodes: result.tickets.map((ticket) => ticket.ticketCode),
    });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
