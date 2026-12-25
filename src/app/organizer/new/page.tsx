import NewEventPage from "@/components/organizer-new-event-client";
import { DemoRoleGuard } from "@/components/demo-role-guard";

export default function NewEventRoutePage() {
  return (
    <DemoRoleGuard allowed={["organizer"]}>
      <NewEventPage />
    </DemoRoleGuard>
  );
}
