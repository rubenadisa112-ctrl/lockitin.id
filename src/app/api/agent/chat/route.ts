import { NextResponse } from "next/server";
import { getAppData } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { eventSlug, message, attendeeName } = body;

    if (!message || !eventSlug) {
      return NextResponse.json(
        { error: "Pesan dan event slug wajib diisi." },
        { status: 400 },
      );
    }

    const { events } = await getAppData();
    const event = events.find((item) => item.slug === eventSlug);

    if (!event) {
      return NextResponse.json(
        { error: "Event tidak ditemukan." },
        { status: 404 },
      );
    }

    const lowerMsg = message.toLowerCase();
    let reply = "";
    let shouldEscalate = false;

    // Rule-based mock Gemini adapter (Fase A)
    if (lowerMsg.includes("jam") || lowerMsg.includes("waktu") || lowerMsg.includes("pukul")) {
      reply = `Halo ${attendeeName || "Kawan"}, acara "${event.title}" diselenggarakan pada tanggal ${event.date} (${event.schedule}) bertempat di ${event.venue}, ${event.area}. Datang 10 menit lebih awal ya!`;
    } else if (lowerMsg.includes("harga") || lowerMsg.includes("tiket") || lowerMsg.includes("bayar") || lowerMsg.includes("biaya")) {
      const priceText = event.price === 0 ? "Gratis (reservasi kursi)" : `Rp ${event.price.toLocaleString("id-ID")} (+ Rp 2.000 biaya layanan flat)`;
      reply = `Harga tiket untuk acara ini adalah ${priceText}. Kursi dikunci selama 5 menit saat checkout.`;
    } else if (lowerMsg.includes("sisa") || lowerMsg.includes("kursi") || lowerMsg.includes("kuota") || lowerMsg.includes("kapasitas")) {
      const remaining = event.capacity - event.sold;
      reply = remaining > 0 ? `Masih tersisa ${remaining} dari ${event.capacity} kursi.` : "Kursi sudah penuh! Kamu bisa masuk daftar tunggu.";
    } else if (lowerMsg.includes("refund") || lowerMsg.includes("batal") || lowerMsg.includes("sengketa") || lowerMsg.includes("diskon") || lowerMsg.includes("tawar")) {
      reply = "Untuk pertanyaan seputar refund, pembatalan, atau penyesuaian harga, saya eskalasikan langsung ke tim manusia kami ya supaya dibantu dengan cepat.";
      shouldEscalate = true;
    } else {
      reply = `Halo ${attendeeName || "Kawan"}, saya AI Assistant untuk event "${event.title}" oleh ${event.host.name}. Acara ini berlokasi di ${event.venue}. Ada hal spesifik tentang acara ini yang ingin kamu tanyakan?`;
    }

    return NextResponse.json({
      reply,
      escalated: shouldEscalate,
      eventTitle: event.title,
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memproses pesan agent." },
      { status: 500 },
    );
  }
}
