import { apiErrorResponse, jsonNoStore } from "@/lib/api";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST() {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return jsonNoStore({ ok: true }, 200);

    const { error } = await supabase.auth.signOut();
    if (error) {
      return jsonNoStore({ error: "Gagal keluar. Coba lagi." }, 500);
    }
    return jsonNoStore({ ok: true });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
