import { randomBytes } from "node:crypto";
import {
  ALLOWED_FILE_TYPES,
  CATEGORY_DOCUMENTS,
  GENERAL_DOCUMENTS,
  MAX_FILE_SIZE,
  PAYMENT_DOCUMENT,
} from "@/lib/application-config";
import { DOCUMENTS_BUCKET, supabaseAdmin } from "@/lib/supabase";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const KNOWN_SLOTS = new Set(
  [...GENERAL_DOCUMENTS, ...Object.values(CATEGORY_DOCUMENTS).flat(), PAYMENT_DOCUMENT].map((d) => d.id)
);

function bad(message: string, status = 400) {
  return Response.json({ error: message }, { status });
}

/**
 * Returns a one-time signed upload URL so the browser can upload a document
 * directly to the private storage bucket (with progress) without the file
 * passing through this server.
 */
export async function POST(request: Request) {
  let body: { draftId?: string; slot?: string; contentType?: string; size?: number };
  try {
    body = await request.json();
  } catch {
    return bad("Invalid request.");
  }
  const { draftId, slot, contentType, size } = body;

  if (!draftId || !UUID_RE.test(draftId)) return bad("Invalid draft.");
  if (!slot || !KNOWN_SLOTS.has(slot)) return bad("Unknown document.");
  if (!contentType || !ALLOWED_FILE_TYPES[contentType]) return bad("Only PDF, JPG and PNG files are allowed.");
  if (typeof size !== "number" || size <= 0 || size > MAX_FILE_SIZE) return bad("Files must be 5 MB or smaller.");

  const path = `drafts/${draftId}/${slot}-${randomBytes(6).toString("hex")}.${ALLOWED_FILE_TYPES[contentType]}`;

  try {
    const { data, error } = await supabaseAdmin().storage.from(DOCUMENTS_BUCKET).createSignedUploadUrl(path);
    if (error || !data) throw error ?? new Error("No signed URL returned");
    return Response.json({ uploadUrl: data.signedUrl, path });
  } catch (err) {
    console.error("[uploads] failed to create signed upload URL", err);
    return bad("Upload is unavailable right now. Please try again.", 500);
  }
}

/** Removes a draft upload (when the applicant removes or replaces a file). */
export async function DELETE(request: Request) {
  let body: { draftId?: string; path?: string };
  try {
    body = await request.json();
  } catch {
    return bad("Invalid request.");
  }
  const { draftId, path } = body;
  if (!draftId || !UUID_RE.test(draftId) || !path || !path.startsWith(`drafts/${draftId}/`) || path.includes("..")) {
    return bad("Invalid file.");
  }
  try {
    await supabaseAdmin().storage.from(DOCUMENTS_BUCKET).remove([path]);
  } catch (err) {
    console.error("[uploads] failed to remove draft file", err);
  }
  return Response.json({ ok: true });
}
