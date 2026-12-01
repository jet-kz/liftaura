import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Download, Eye, FileText } from "lucide-react";
import { requireAdmin } from "@/lib/admin-auth";
import { DOCUMENTS_BUCKET, supabaseAdmin } from "@/lib/supabase";
import {
  ANSWER_FIELDS,
  APPLICATION_STATUSES,
  categoryLabel,
  formatBytes,
  getAllDocuments,
  statusLabel,
} from "@/lib/application-config";
import AdminBar from "../../AdminBar";
import { updateApplication } from "../../actions";

type Doc = { slot: string; label: string; path: string; name: string; size: number; type: string };

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const LINK_TTL_SECONDS = 10 * 60;

export default async function ApplicationDetail(props: PageProps<"/admin/applications/[id]">) {
  const admin = await requireAdmin();
  const { id } = await props.params;
  if (!UUID_RE.test(id)) notFound();

  const db = supabaseAdmin();
  const { data: app } = await db.from("applications").select("*").eq("id", id).maybeSingle();
  if (!app) notFound();

  const docs = (app.documents ?? []) as Doc[];
  const bucket = db.storage.from(DOCUMENTS_BUCKET);

  // Short-lived signed links, generated only for signed-in admins.
  const links = await Promise.all(
    docs.map(async (d) => {
      const ext = d.path.split(".").pop();
      const downloadName = `${app.application_id}-${d.slot}.${ext}`;
      const [view, download] = await Promise.all([
        bucket.createSignedUrl(d.path, LINK_TTL_SECONDS),
        bucket.createSignedUrl(d.path, LINK_TTL_SECONDS, { download: downloadName }),
      ]);
      return { view: view.data?.signedUrl, download: download.data?.signedUrl };
    })
  );

  const expectedDocs = getAllDocuments(app.category, app.education_level);
  const missingOptional = expectedDocs.filter((s) => !docs.some((d) => d.slot === s.id));
  const answers = (app.answers ?? {}) as Record<string, string>;
  const sections = [...new Set(ANSWER_FIELDS.map((f) => f.section))];

  const fmtDate = (v: string) =>
    new Date(v).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

  return (
    <div className="container" style={{ paddingBottom: "5rem" }}>
      <AdminBar email={admin.email} />

      <Link href="/admin" className="text-sm text-muted inline-flex items-center gap-1 mb-6 link-plain">
        <ArrowLeft size={14} /> All applications
      </Link>

      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="eyebrow" style={{ marginBottom: "0.25rem" }}>{app.application_id}</p>
          <h1 className="section-title" style={{ marginBottom: "0.25rem" }}>{app.full_name}</h1>
          <p className="text-muted">
            {categoryLabel(app.category, app.education_level, app.other_category)} · Submitted {fmtDate(app.created_at)}
          </p>
        </div>
        <span className="badge badge-blue" style={{ fontSize: "0.8125rem" }}>{statusLabel(app.status)}</span>
      </div>

      {/* Review */}
      <div className="admin-section">
        <h2>Review</h2>
        <form action={updateApplication} className="flex-col gap-4" style={{ maxWidth: 640 }}>
          <input type="hidden" name="id" value={app.id} />
          <div>
            <label className="form-label" htmlFor="status">Status</label>
            <select id="status" name="status" defaultValue={app.status} className="form-input">
              {APPLICATION_STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </div>
          <div>
            <label className="form-label" htmlFor="admin_notes">Internal notes</label>
            <textarea id="admin_notes" name="admin_notes" rows={3} defaultValue={app.admin_notes ?? ""} className="form-input" />
          </div>
          <div>
            <button type="submit" className="btn btn-primary">Save</button>
          </div>
        </form>
      </div>

      {/* Documents */}
      <div className="admin-section">
        <h2>Documents ({docs.length})</h2>
        <p className="text-sm text-muted mb-4">Links expire after 10 minutes. Refresh the page for new links.</p>
        <div className="admin-docs">
          {docs.map((d, i) => (
            <div key={d.path} className="admin-doc">
              <FileText size={20} className="text-muted" />
              <div className="admin-doc-body">
                <p>{d.label}</p>
                <p>{d.name} · {formatBytes(d.size)}</p>
              </div>
              <div className="upload-actions">
                {links[i].view && (
                  <a href={links[i].view} target="_blank" rel="noopener noreferrer"><Eye size={15} /> View</a>
                )}
                {links[i].download && (
                  <a href={links[i].download}><Download size={15} /> Download</a>
                )}
              </div>
            </div>
          ))}
          {docs.length === 0 && <p className="text-muted">No documents uploaded.</p>}
        </div>
        {missingOptional.length > 0 && (
          <p className="text-sm text-muted mt-4">
            Not provided: {missingOptional.map((s) => `${s.label} (${s.requirement})`).join(", ")}
          </p>
        )}
      </div>

      {/* Personal */}
      <div className="admin-section">
        <h2>Personal information</h2>
        <dl className="admin-dl">
          <div><dt>Email</dt><dd><a className="link" href={`mailto:${app.email}`}>{app.email}</a></dd></div>
          <div><dt>Phone</dt><dd><a className="link" href={`tel:${app.phone}`}>{app.phone}</a></dd></div>
          <div><dt>Gender</dt><dd className="capitalize">{app.gender}</dd></div>
          <div><dt>Date of birth</dt><dd>{app.dob}</dd></div>
          <div><dt>State / LGA</dt><dd>{app.state} / {app.lga}</dd></div>
          <div><dt>Occupation</dt><dd>{app.occupation}</dd></div>
        </dl>
      </div>

      {sections.map((section) => (
        <div key={section} className="admin-section">
          <h2>{section}</h2>
          <dl className="admin-dl">
            {ANSWER_FIELDS.filter((f) => f.section === section).map((f) => (
              <div key={f.key} className="full"><dt>{f.label}</dt><dd>{answers[f.key] || "—"}</dd></div>
            ))}
            {section === "Merit assessment" && (
              <div className="full">
                <dt>Received similar support before</dt>
                <dd>{app.received_support_before ? `Yes — ${app.previous_support_details || "no details given"}` : "No"}</dd>
              </div>
            )}
          </dl>
        </div>
      ))}
    </div>
  );
}
