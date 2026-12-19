import { apiErrorResponse, jsonNoStore } from "@/lib/api";
import { requireRoleApi } from "@/lib/auth";
import { getTicketsForUser } from "@/lib/db";

export async function GET() {
  try {
    const user = await requireRoleApi(["user", "organizer", "admin"]);
    const tickets = await getTicketsForUser(user.id);
    return jsonNoStore({ tickets });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
