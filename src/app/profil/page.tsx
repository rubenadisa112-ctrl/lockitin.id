import { ProfileForm } from "@/components/profile-form";
import { requireRole } from "@/lib/auth";

export default async function ProfilPage() {
  const user = await requireRole(["user", "organizer", "admin"]);
  return (
    <ProfileForm
      key={`${user.id}:${user.name}:${user.interests.join("|")}`}
      initialUser={user}
    />
  );
}
