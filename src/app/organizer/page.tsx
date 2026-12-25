import OrganizerPage from "@/components/organizer-dashboard-client";
import { DemoRoleGuard } from "@/components/demo-role-guard";

export default function OrganizerDashboardPage() {
  return (
    <DemoRoleGuard allowed={["organizer"]}>
      <OrganizerPage />
    </DemoRoleGuard>
  );
}
