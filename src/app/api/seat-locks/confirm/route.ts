import { NextResponse } from "next/server";
import { confirmSeatLock } from "@/lib/lock-store";

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Body tidak valid." }, { status: 400 });
  }

  const payload = body as { lockId?: unknown };
  const lockId = typeof payload.lockId === "string" ? payload.lockId : "";

  if (!lockId) {
    return NextResponse.json({ error: "lockId wajib diisi." }, { status: 400 });
  }

  const result = confirmSeatLock(lockId);

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 409 });
  }

  return NextResponse.json({
    orderId: result.orderId,
    ticketCode: result.ticketCode,
    alreadyConfirmed: result.alreadyConfirmed,
  });
}
