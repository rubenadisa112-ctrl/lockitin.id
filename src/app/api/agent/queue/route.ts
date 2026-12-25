import { NextResponse } from "next/server";

export async function GET() {
  // Mock data for the admin escalation queue (Fase A)
  const queue = [
    {
      id: "ESC-8122",
      eventTitle: "Sip & Paint in Ubud",
      userName: "Ayu",
      topic: "Refund",
      reason: "Bertanya tentang pembatalan karena cuaca.",
      status: "open",
      createdAt: new Date().toISOString(),
      deadlineAt: new Date(Date.now() + 10 * 3600 * 1000).toISOString(),
    },
    {
      id: "ESC-9041",
      eventTitle: "Morning Run Sanur",
      userName: "Budi",
      topic: "General",
      reason: "Minta nomor telepon organizer.",
      status: "in_progress",
      createdAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
      deadlineAt: new Date(Date.now() + 8 * 3600 * 1000).toISOString(),
    },
  ];

  return NextResponse.json(queue);
}
