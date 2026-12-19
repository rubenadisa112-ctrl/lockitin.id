import { jsonNoStore, apiErrorResponse } from "@/lib/api";
import { getSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getSession();
    return jsonNoStore({ user: session?.user ?? null });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
