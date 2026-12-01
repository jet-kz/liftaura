import Link from "next/link";
import { requireAdmin } from "@/lib/admin-auth";
import { supabaseAdmin } from "@/lib/supabase";
import { APPLICATION_STATUSES, CATEGORIES, categoryLabel, statusLabel } from "@/lib/application-config";
import AdminBar from "./AdminBar";

type Row = {
  id: string;
  application_id: string;
  created_at: string;
  status: string;
  full_name: string;
  email: string;
  phone: string;
  state: string;
  category: string;
  education_level: string | null;
  other_category: string | null;
};

const STATUS_BADGE: Record<string, string> = {
  new: "badge badge-blue",
  under_review: "badge badge-amber",
  shortlisted: "badge badge-amber",
  approved: "badge badge-green",
  rejected: "badge badge-grey",
};

export default async function AdminDashboard(props: PageProps<"/admin">) {
  const admin = await requireAdmin();
  const sp = await props.searchParams;
  const q = typeof sp.q === "string" ? sp.q.replace(/[^\p{L}\p{N}@.\-_ ]/gu, "").trim().slice(0, 100) : "";
  const status = typeof sp.status === "string" ? sp.status : "";
  const category = typeof sp.category === "string" ? sp.category : "";

  const db = supabaseAdmin();
  let query = db
    .from("applications")
    .select("id, application_id, created_at, status, full_name, email, phone, state, category, education_level, other_category")
    .order("created_at", { ascending: false })
    .limit(500);
  if (q) query = query.or(`full_name.ilike.%${q}%,email.ilike.%${q}%,application_id.ilike.%${q}%,phone.ilike.%${q}%`);
  if (APPLICATION_STATUSES.some((s) => s.id === status)) query = query.eq("status", status);
  if (CATEGORIES.some((c) => c.id === category)) query = query.eq("category", category);

  const [{ data, error }, { data: statusRows }] = await Promise.all([
    query,
    db.from("applications").select("status").limit(10000),
  ]);
  const rows = (data ?? []) as Row[];
  const counts = (statusRows ?? []).reduce<Record<string, number>>((acc, r) => {
    acc[r.status] = (acc[r.status] ?? 0) + 1;
    return acc;
  }, {});
  const total = statusRows?.length ?? 0;

  return (
    <div className="container">
      <AdminBar email={admin.email} />

      <div className="admin-stats">
        <div><p>{total}</p><p>Total applications</p></div>
        {APPLICATION_STATUSES.map((s) => (
          <div key={s.id}><p>{counts[s.id] ?? 0}</p><p>{s.label}</p></div>
        ))}
      </div>

      <form className="admin-filters" method="get">
        <input name="q" defaultValue={q} placeholder="Search name, email, phone or application ID" className="form-input" />
        <select name="status" defaultValue={status} className="form-input">
          <option value="">All statuses</option>
          {APPLICATION_STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
        </select>
        <select name="category" defaultValue={category} className="form-input">
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
        </select>
        <button type="submit" className="btn btn-primary">Filter</button>
        {(q || status || category) && <Link href="/admin" className="btn btn-ghost">Clear</Link>}
      </form>

      {error && <div className="form-errors mb-6">Could not load applications: {error.message}</div>}

      <div className="admin-table-wrap" style={{ paddingBottom: "4rem" }}>
        <table className="admin-table">
          <thead>
            <tr>
              <th style={{ paddingLeft: "0.75rem" }}>Application ID</th>
              <th>Applicant</th>
              <th>Category</th>
              <th>Submitted</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td><Link href={`/admin/applications/${r.id}`}>{r.application_id}</Link></td>
                <td>
                  <div className="font-semibold">{r.full_name}</div>
                  <div className="text-muted text-xs">{r.email} · {r.phone}</div>
                </td>
                <td>{categoryLabel(r.category, r.education_level, r.other_category)}</td>
                <td className="whitespace-nowrap">
                  {new Date(r.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                </td>
                <td><span className={STATUS_BADGE[r.status] ?? "badge badge-grey"}>{statusLabel(r.status)}</span></td>
              </tr>
            ))}
            {rows.length === 0 && !error && (
              <tr><td colSpan={5} className="text-center text-muted" style={{ padding: "3rem 0" }}>No applications found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
