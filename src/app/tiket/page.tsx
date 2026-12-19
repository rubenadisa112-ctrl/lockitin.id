import { TicketList } from "@/components/ticket-list";
import { requireRole } from "@/lib/auth";
import { getAppData, getTicketsForUser } from "@/lib/db";

export default async function TiketPage() {
  const user = await requireRole(["user", "organizer", "admin"]);
  const [tickets, appData] = await Promise.all([
    getTicketsForUser(user.id),
    getAppData(),
  ]);
  const eventById = new Map(appData.events.map((event) => [event.id, event]));
  const items = tickets.map((ticket) => ({
    ticket,
    event: eventById.get(ticket.eventId) ?? null,
  }));
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "") ?? "https://lockitin.id";

  return <TicketList tickets={items} siteUrl={siteUrl} />;
}
