import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { eventSlug, attendeeName, topic, reason } = body;

    if (!eventSlug || !reason) {
      return NextResponse.json(
        { error: "Event dan alasan eskalasi wajib diisi." },
        { status: 400 },
      );
    }

    // In a real app, this would insert into the 'escalations' table in Supabase.
    // Since this is a demo, we mock the result.
    console.log("[Escalation Requested]", { eventSlug, attendeeName, topic, reason });

    return NextResponse.json({
      message: "Laporan eskalasi diterima. Tim kami akan menghubungi kamu dalam maksimal 12 jam.",
      escalationId: "ESC-" + Math.floor(Math.random() * 10000),
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memproses eskalasi." },
      { status: 500 },
    );
  }
}
