import OrganizerPage from "@/components/organizer-dashboard-client";
import { requireRole } from "@/lib/auth";

export default async function OrganizerDashboardPage() {
  await requireRole(["organizer", "admin"]);
  return <OrganizerPage />;
}
