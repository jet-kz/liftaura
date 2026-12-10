"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { checkCredentials, clearSessionCookie, requireAdmin, setSessionCookie } from "@/lib/admin-auth";
import { APPLICATION_STATUSES, categoryLabel, statusLabel } from "@/lib/application-config";
import { NOTIFY_EMAIL, sendMail } from "@/lib/email";
import { buildStatusEmail } from "@/lib/status-emails";
import { DOCUMENTS_BUCKET, supabaseAdmin } from "@/lib/supabase";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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

export type ReviewState = { ok?: boolean; message?: string; error?: string } | undefined;

export async function updateApplication(_prev: ReviewState, formData: FormData): Promise<ReviewState> {
  const admin = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  const notes = String(formData.get("admin_notes") ?? "").slice(0, 5000);
  const paymentVerified = formData.get("payment_verified") === "on";
  const notify = formData.get("notify_applicant") === "on";
  if (!UUID_RE.test(id)) return { error: "Invalid application." };
  if (!APPLICATION_STATUSES.some((s) => s.id === status)) return { error: "Invalid status." };

  const db = supabaseAdmin();
  const { data: current, error: readError } = await db
    .from("applications")
    .select("status, payment_verified, full_name, email, application_id, category, education_level, other_category")
    .eq("id", id)
    .maybeSingle();
  if (readError || !current) return { error: "Application not found." };

  const now = new Date().toISOString();
  const update: Record<string, unknown> = { status, admin_notes: notes || null, updated_at: now };
  if (paymentVerified !== current.payment_verified) {
    update.payment_verified = paymentVerified;
    update.payment_verified_at = paymentVerified ? now : null;
    update.payment_verified_by = paymentVerified ? admin.email : null;
  }
  const { error } = await db.from("applications").update(update).eq("id", id);
  if (error) return { error: "Could not save. Please try again." };

  revalidatePath(`/admin/applications/${id}`);
  revalidatePath("/admin");

  const statusChanged = status !== current.status;
  if (!statusChanged || !notify) return { ok: true, message: "Saved." };

  const mail = buildStatusEmail(status, {
    fullName: current.full_name,
    applicationId: current.application_id,
    category: categoryLabel(current.category, current.education_level, current.other_category),
  });
  if (!mail) return { ok: true, message: `Saved. No email is sent for "${statusLabel(status)}".` };
  try {
    await sendMail({ to: current.email, replyTo: NOTIFY_EMAIL, ...mail });
    return { ok: true, message: `Saved, and ${current.email} has been emailed.` };
  } catch (err) {
    console.error("[admin] status email failed", err);
    return { ok: true, error: "Saved, but the email to the applicant could not be sent." };
  }
}

/** Permanently removes an application and all of its stored documents. */
export async function deleteApplication(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const confirmId = String(formData.get("confirm_id") ?? "").trim().toUpperCase();
  if (!UUID_RE.test(id)) throw new Error("Invalid application");

  const db = supabaseAdmin();
  const { data: app } = await db.from("applications").select("application_id, documents").eq("id", id).maybeSingle();
  if (!app) redirect("/admin");
  if (confirmId !== app.application_id) throw new Error("Confirmation did not match");

  const bucket = db.storage.from(DOCUMENTS_BUCKET);
  const paths = new Set<string>(((app.documents ?? []) as { path: string }[]).map((d) => d.path));
  const { data: folder } = await bucket.list(`applications/${app.application_id}`, { limit: 100 });
  for (const f of folder ?? []) paths.add(`applications/${app.application_id}/${f.name}`);
  if (paths.size) {
    const { error: rmError } = await bucket.remove([...paths]);
    if (rmError) console.error("[admin] could not remove documents", rmError);
  }

  const { error } = await db.from("applications").delete().eq("id", id);
  if (error) throw new Error("Could not delete application");

  revalidatePath("/admin");
  redirect("/admin?deleted=1");
}
