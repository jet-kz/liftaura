"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { checkCredentials, clearSessionCookie, requireAdmin, setSessionCookie } from "@/lib/admin-auth";
import { APPLICATION_STATUSES } from "@/lib/application-config";
import { supabaseAdmin } from "@/lib/supabase";

export async function login(_prev: { error?: string } | undefined, formData: FormData) {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  if (!checkCredentials(email, password)) {
    // Small delay to slow down guessing.
    await new Promise((r) => setTimeout(r, 600));
    return { error: "Incorrect email or password." };
  }
  await setSessionCookie(email);
  redirect("/admin");
}

export async function logout() {
  await clearSessionCookie();
  redirect("/admin/login");
}

export async function updateApplication(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  const notes = String(formData.get("admin_notes") ?? "").slice(0, 5000);
  if (!APPLICATION_STATUSES.some((s) => s.id === status)) throw new Error("Invalid status");

  const { error } = await supabaseAdmin()
    .from("applications")
    .update({ status, admin_notes: notes || null, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw new Error("Could not update application");

  revalidatePath(`/admin/applications/${id}`);
  revalidatePath("/admin");
}
