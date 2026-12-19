import { NextResponse } from "next/server";
import { createSeatLock, releaseSeatLock } from "@/lib/lock-store";

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Body tidak valid." }, { status: 400 });
  }

  const payload = body as { eventId?: unknown; quantity?: unknown };
  const eventId = typeof payload.eventId === "string" ? payload.eventId : "";
  const quantity = typeof payload.quantity === "number" ? payload.quantity : 1;

  const result = createSeatLock(eventId, quantity);

  if (!result.ok) {
    return NextResponse.json(
      { error: result.error, remaining: result.remaining },
      { status: 409 },
    );
  }

  return NextResponse.json({
    id: result.lock.id,
    eventId: result.lock.eventId,
    quantity: result.lock.quantity,
    expiresAt: new Date(result.lock.expiresAt).toISOString(),
    remaining: result.remaining,
  });
}

export async function DELETE(request: Request) {
  const id = new URL(request.url).searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "Lock id wajib diisi." }, { status: 400 });
  }

  const released = releaseSeatLock(id);
  return NextResponse.json({ released });
}
