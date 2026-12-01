import { randomInt } from "node:crypto";
import {
  ANSWER_FIELDS,
  CATEGORIES,
  EDUCATION_LEVELS,
  SITE,
  categoryLabel,
  getAllDocuments,
} from "@/lib/application-config";
import { NOTIFY_EMAIL, emailLayout, escapeHtml, rowsTable, sendMail } from "@/lib/email";
import { DOCUMENTS_BUCKET, supabaseAdmin } from "@/lib/supabase";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type IncomingDoc = { slot: string; path: string; name: string; size: number; type: string };

function bad(message: string, status = 400) {
  return Response.json({ error: message }, { status });
}

function str(v: unknown, max = 5000) {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

function newApplicationId() {
  // e.g. LFT-2612-7K3Q9M  (year+month, then 6 unambiguous characters)
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const now = new Date();
  const ym = `${String(now.getFullYear()).slice(2)}${String(now.getMonth() + 1).padStart(2, "0")}`;
  let rand = "";
  for (let i = 0; i < 6; i++) rand += alphabet[randomInt(alphabet.length)];
  return `LFT-${ym}-${rand}`;
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return bad("Invalid request.");
  }

  // ── Validate fields ──────────────────────────────────────────
  const draftId = str(body.draftId, 64);
  if (!UUID_RE.test(draftId)) return bad("Invalid application session. Please refresh and try again.");

  const p = {
    fullName: str(body.fullName, 200),
    gender: str(body.gender, 20),
    dob: str(body.dob, 10),
    phone: str(body.phone, 40),
    email: str(body.email, 200).toLowerCase(),
    state: str(body.state, 100),
    lga: str(body.lga, 100),
    occupation: str(body.occupation, 200),
  };
  const missing = Object.entries(p).filter(([, v]) => !v).map(([k]) => k);
  if (missing.length) return bad("Please complete all personal information fields.");
  if (!EMAIL_RE.test(p.email)) return bad("Please enter a valid email address.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(p.dob)) return bad("Please enter a valid date of birth.");

  const category = str(body.supportCategory, 40);
  if (!CATEGORIES.some((c) => c.id === category)) return bad("Please choose a support category.");
  const educationLevel = category === "education" ? str(body.educationLevel, 40) : "";
  if (category === "education" && !EDUCATION_LEVELS.some((l) => l.id === educationLevel)) {
    return bad("Please choose undergraduate or graduate scholarship.");
  }
  const otherCategory = category === "other" ? str(body.otherCategory, 200) : "";
  if (category === "other" && !otherCategory) return bad("Please specify your support category.");

  const answers: Record<string, string> = {};
  for (const f of ANSWER_FIELDS) {
    answers[f.key] = str(body[f.key]);
    if (!answers[f.key]) return bad(`Please answer: ${f.label}.`);
  }
  const receivedSupportBefore = body.receivedSupportBefore === "yes";
  const previousSupportDetails = receivedSupportBefore ? str(body.previousSupportDetails) : "";

  if (body.consent !== true) return bad("Please confirm that your information is accurate.");

  // ── Validate documents ───────────────────────────────────────
  const slots = getAllDocuments(category, educationLevel);
  const slotIds = new Set(slots.map((s) => s.id));
  const rawDocs = Array.isArray(body.documents) ? (body.documents as IncomingDoc[]) : [];
  const docs = new Map<string, IncomingDoc>();
  for (const d of rawDocs) {
    if (!d || typeof d.slot !== "string" || typeof d.path !== "string") continue;
    if (!slotIds.has(d.slot)) continue;
    if (!d.path.startsWith(`drafts/${draftId}/${d.slot}-`) || d.path.includes("..")) {
      return bad("One of your documents is invalid. Please upload it again.");
    }
    docs.set(d.slot, {
      slot: d.slot,
      path: d.path,
      name: str(d.name, 200) || d.slot,
      size: Number(d.size) || 0,
      type: str(d.type, 50),
    });
  }
  const missingDocs = slots.filter((s) => s.requirement === "required" && !docs.has(s.id));
  if (missingDocs.length) {
    return bad(`Please upload: ${missingDocs.map((d) => d.label).join(", ")}.`);
  }

  const db = supabaseAdmin();
  const bucket = db.storage.from(DOCUMENTS_BUCKET);

  // Confirm every file actually exists in storage.
  const { data: listed, error: listError } = await bucket.list(`drafts/${draftId}`, { limit: 100 });
  if (listError) {
    console.error("[applications] list failed", listError);
    return bad("We could not verify your documents. Please try again.", 500);
  }
  const existing = new Set((listed ?? []).map((f) => `drafts/${draftId}/${f.name}`));
  const notFound = [...docs.values()].filter((d) => !existing.has(d.path));
  if (notFound.length) {
    const labels = notFound.map((d) => slots.find((s) => s.id === d.slot)?.label ?? d.slot);
    return bad(`These uploads did not complete, please upload them again: ${labels.join(", ")}.`);
  }

  // ── Save ─────────────────────────────────────────────────────
  let applicationId = "";
  let rowId = "";
  for (let attempt = 0; attempt < 5; attempt++) {
    applicationId = newApplicationId();
    const { data, error } = await db
      .from("applications")
      .insert({
        application_id: applicationId,
        full_name: p.fullName,
        gender: p.gender,
        dob: p.dob,
        phone: p.phone,
        email: p.email,
        state: p.state,
        lga: p.lga,
        occupation: p.occupation,
        category,
        education_level: educationLevel || null,
        other_category: otherCategory || null,
        answers,
        received_support_before: receivedSupportBefore,
        previous_support_details: previousSupportDetails || null,
        documents: [],
      })
      .select("id")
      .single();
    if (!error && data) {
      rowId = data.id;
      break;
    }
    if (error?.code !== "23505") {
      console.error("[applications] insert failed", error);
      return bad("We could not save your application. Please try again.", 500);
    }
  }
  if (!rowId) return bad("We could not save your application. Please try again.", 500);

  // Move files out of the draft folder into the application's own folder.
  const finalDocs = [];
  for (const d of docs.values()) {
    const ext = d.path.split(".").pop();
    const target = `applications/${applicationId}/${d.slot}.${ext}`;
    const { error } = await bucket.move(d.path, target);
    if (error) console.error("[applications] move failed", d.path, error);
    finalDocs.push({
      slot: d.slot,
      label: slots.find((s) => s.id === d.slot)?.label ?? d.slot,
      path: error ? d.path : target,
      name: d.name,
      size: d.size,
      type: d.type,
    });
  }
  // Clean up any leftover draft files (e.g. replaced uploads).
  const leftovers = [...existing].filter((path) => ![...docs.values()].some((d) => d.path === path));
  if (leftovers.length) await bucket.remove(leftovers);

  const { error: updateError } = await db.from("applications").update({ documents: finalDocs }).eq("id", rowId);
  if (updateError) console.error("[applications] documents update failed", updateError);

  // ── Emails (failures are logged, not shown to the applicant: the application is saved) ──
  const catLabel = categoryLabel(category, educationLevel, otherCategory);
  const siteUrl = (process.env.SITE_URL || new URL(request.url).origin).replace(/\/$/, "");
  const adminLink = `${siteUrl}/admin/applications/${rowId}`;

  const adminRows: [string, string][] = [
    ["Application ID", applicationId],
    ["Name", p.fullName],
    ["Email", p.email],
    ["Phone", p.phone],
    ["Location", `${p.lga}, ${p.state}`],
    ["Category", catLabel],
    ["Documents uploaded", `${finalDocs.length}`],
  ];

  const results = await Promise.allSettled([
    sendMail({
      to: NOTIFY_EMAIL,
      replyTo: p.email,
      subject: `New application ${applicationId} — ${p.fullName} (${catLabel})`,
      text: `New application received.\n\n${adminRows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\nReview it: ${adminLink}`,
      html: emailLayout(
        "New application received",
        `${rowsTable(adminRows)}
        <p style="margin:24px 0 0"><a href="${escapeHtml(adminLink)}" style="display:inline-block;background:#1a4fad;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:600">Review application</a></p>
        <p style="margin:16px 0 0;font-size:12px;color:#4a6fa5">Documents are stored privately. Sign in to the admin area to view or download them.</p>`
      ),
    }),
    sendMail({
      to: p.email,
      replyTo: NOTIFY_EMAIL,
      subject: `Application received — ${applicationId}`,
      text: `Dear ${p.fullName},\n\nThank you for applying to ${SITE.name}. We have received your application for ${catLabel}.\n\nYour application ID is ${applicationId}. Please keep it for your records.\n\nOur team will review your application and contact you if you are shortlisted.\n\n${SITE.name}`,
      html: emailLayout(
        "We've received your application",
        `<p style="margin:0 0 16px;font-size:15px;line-height:1.6">Dear ${escapeHtml(p.fullName)},</p>
        <p style="margin:0 0 16px;font-size:15px;line-height:1.6">Thank you for applying to ${SITE.name}. We have received your application for <strong>${escapeHtml(catLabel)}</strong>.</p>
        <p style="margin:0 0 8px;font-size:13px;color:#4a6fa5">Your application ID</p>
        <p style="margin:0 0 16px;font-size:24px;font-weight:700;letter-spacing:1px;color:#020c1b">${applicationId}</p>
        <p style="margin:0;font-size:15px;line-height:1.6">Please keep this ID for your records. Our team will review your application and contact you if you are shortlisted.</p>`
      ),
    }),
  ]);
  results.forEach((r, i) => {
    if (r.status === "rejected") console.error(`[applications] email ${i === 0 ? "admin" : "applicant"} failed`, r.reason);
  });

  return Response.json({ applicationId });
}
