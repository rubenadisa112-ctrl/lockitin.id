import { TicketList } from "@/components/ticket-list";
import { DemoRoleGuard } from "@/components/demo-role-guard";

export default function TiketPage() {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "") ?? "https://lockitin.id";

  return (
    <DemoRoleGuard allowed={["user", "organizer", "admin"]}>
      <TicketList siteUrl={siteUrl} />
    </DemoRoleGuard>
  );
}
