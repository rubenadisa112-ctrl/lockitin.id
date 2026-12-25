import { ProfileForm } from "@/components/profile-form";
import { DemoRoleGuard } from "@/components/demo-role-guard";

export default function ProfilPage() {
  return (
    <DemoRoleGuard allowed={["user", "organizer", "admin"]}>
      <ProfileForm />
    </DemoRoleGuard>
  );
}
