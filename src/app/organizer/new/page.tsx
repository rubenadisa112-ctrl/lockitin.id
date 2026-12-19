import NewEventPage from "@/components/organizer-new-event-client";
import { requireRole } from "@/lib/auth";

export default async function NewEventRoutePage() {
  await requireRole(["organizer", "admin"]);
  return <NewEventPage />;
}
