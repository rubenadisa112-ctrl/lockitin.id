import { NextResponse } from "next/server";
import { apiErrorResponse, jsonNoStore, readJsonBody } from "@/lib/api";
import { requireRoleApi } from "@/lib/auth";
import { seatLockCreateSchema } from "@/lib/schemas";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    await requireRoleApi(["user", "organizer", "admin"]);
    const parsed = seatLockCreateSchema.safeParse(await readJsonBody(request));
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Jumlah peserta harus 1 sampai 4." },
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

    const { data, error } = await supabase.rpc("create_seat_lock", {
      p_event_id: parsed.data.eventId,
      p_quantity: parsed.data.quantity,
    });

    if (error) {
      if (error.message === "AUTH_REQUIRED") {
        return NextResponse.json({ error: "Silakan masuk terlebih dahulu." }, { status: 401 });
      }
      return NextResponse.json(
        { error: error.message || "Kursi tidak tersedia." },
        { status: 409 },
      );
    }

    const result = data as {
      lockId: string;
      eventId: string;
      quantity: number;
      expiresAt: string;
      remaining: number;
    };

    return jsonNoStore({
      id: result.lockId,
      eventId: result.eventId,
      quantity: result.quantity,
      expiresAt: result.expiresAt,
      remaining: result.remaining,
    }, 201);
  } catch (error) {
    return apiErrorResponse(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await requireRoleApi(["user", "organizer", "admin"]);
    const id = new URL(request.url).searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Lock id wajib diisi." }, { status: 400 });
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json(
        { error: "Konfigurasi Supabase belum tersedia." },
        { status: 503 },
      );
    }

    const { data, error } = await supabase
      .from("seat_locks")
      .update({ status: "cancelled" })
      .eq("id", id)
      .eq("user_id", user.id)
      .eq("status", "active")
      .select("id");
    if (error) {
      return NextResponse.json({ error: "Lock gagal dilepas." }, { status: 400 });
    }

    return jsonNoStore({ released: (data ?? []).length > 0 });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
