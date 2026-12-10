import { getAdmin } from "@/lib/admin-auth";
import { applyFilters, parseFilters } from "@/lib/admin-data";
import { ANSWER_FIELDS, categoryLabel, statusLabel } from "@/lib/application-config";
import { supabaseAdmin } from "@/lib/supabase";

const BATCH = 1000;

/** Quotes a CSV cell, and neutralises values Excel would run as a formula. */
function cell(value: unknown) {
  let s = value === null || value === undefined ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

/** CSV of the applications matching the dashboard's current filters. */
export async function GET(request: Request) {
  if (!(await getAdmin())) return new Response("Not signed in", { status: 401 });

  const url = new URL(request.url);
  const filters = parseFilters(Object.fromEntries(url.searchParams));
  const db = supabaseAdmin();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const rows: any[] = [];
  for (let from = 0; ; from += BATCH) {
    const { data, error } = await applyFilters(
      db.from("applications").select("*").order("created_at", { ascending: false }).range(from, from + BATCH - 1),
      filters
    );
    if (error) return new Response("Could not export applications", { status: 500 });
    rows.push(...(data ?? []));
    if (!data || data.length < BATCH) break;
  }

  const headers = [
    "Application ID", "Submitted", "Status", "Payment confirmed", "Full name", "Email", "Phone", "Gender",
    "Date of birth", "State", "LGA", "Occupation", "Category", "Documents uploaded",
    ...ANSWER_FIELDS.map((f) => f.label), "Received support before", "Previous support details", "Internal notes",
  ];
  const lines = rows.map((r) =>
    [
      r.application_id,
      new Date(r.created_at).toISOString().replace("T", " ").slice(0, 16),
      statusLabel(r.status),
      r.payment_verified ? "Yes" : "No",
      r.full_name, r.email, r.phone, r.gender, r.dob, r.state, r.lga, r.occupation,
      categoryLabel(r.category, r.education_level, r.other_category),
      Array.isArray(r.documents) ? r.documents.length : 0,
      ...ANSWER_FIELDS.map((f) => r.answers?.[f.key] ?? ""),
      r.received_support_before ? "Yes" : "No",
      r.previous_support_details,
      r.admin_notes,
    ].map(cell).join(",")
  );

  // BOM so Excel opens names with accents correctly.
  const csv = "﻿" + [headers.map(cell).join(","), ...lines].join("\r\n");
  const stamp = new Date().toISOString().slice(0, 10);
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="liftaura-applications-${stamp}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
