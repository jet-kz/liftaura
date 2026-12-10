import Link from "next/link";
import { CheckCircle2, ChevronLeft, ChevronRight, Download } from "lucide-react";
import { requireAdmin } from "@/lib/admin-auth";
import { PAGE_SIZE, applyFilters, filtersToQuery, parseFilters } from "@/lib/admin-data";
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
  category: string;
  education_level: string | null;
  other_category: string | null;
  payment_verified: boolean;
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
  const filters = parseFilters(sp);
  const pageParam = Number(typeof sp.page === "string" ? sp.page : 1);
  const page = Number.isInteger(pageParam) && pageParam > 0 ? pageParam : 1;
  const from = (page - 1) * PAGE_SIZE;

  const db = supabaseAdmin();
  const listQuery = applyFilters(
    db
      .from("applications")
      .select(
        "id, application_id, created_at, status, full_name, email, phone, category, education_level, other_category, payment_verified",
        { count: "exact" }
      )
      .order("created_at", { ascending: false })
      .range(from, from + PAGE_SIZE - 1),
    filters
  );
  // Exact counts per status without downloading rows.
  const countFor = (status?: string) => {
    const q = db.from("applications").select("id", { count: "exact", head: true });
    return status ? q.eq("status", status) : q;
  };

  const [{ data, error, count }, totalRes, ...statusRes] = await Promise.all([
    listQuery,
    countFor(),
    ...APPLICATION_STATUSES.map((s) => countFor(s.id)),
  ]);
  const rows = (data ?? []) as Row[];
  const matching = count ?? 0;
  const pages = Math.max(1, Math.ceil(matching / PAGE_SIZE));
  const filtered = Boolean(filters.q || filters.status || filters.category || filters.payment);

  return (
    <div className="container">
      <AdminBar email={admin.email} />

      {sp.deleted === "1" && (
        <div className="form-success mt-4"><CheckCircle2 size={18} /> <span>The application and its documents were deleted.</span></div>
      )}

      <div className="admin-stats">
        <div><p>{totalRes.count ?? 0}</p><p>Total applications</p></div>
        {APPLICATION_STATUSES.map((s, i) => (
          <Link key={s.id} href={`/admin${filtersToQuery({ ...filters, status: s.id })}`} className="admin-stat-link">
            <p>{statusRes[i].count ?? 0}</p><p>{s.label}</p>
          </Link>
        ))}
      </div>

      <form className="admin-filters" method="get">
        <input name="q" defaultValue={filters.q} placeholder="Search name, email, phone or application ID" className="form-input" />
        <select name="status" defaultValue={filters.status} className="form-input">
          <option value="">All statuses</option>
          {APPLICATION_STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
        </select>
        <select name="category" defaultValue={filters.category} className="form-input">
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
        </select>
        <select name="payment" defaultValue={filters.payment} className="form-input">
          <option value="">Any payment</option>
          <option value="verified">Payment confirmed</option>
          <option value="unverified">Payment not confirmed</option>
        </select>
        <button type="submit" className="btn btn-primary">Filter</button>
        {filtered && <Link href="/admin" className="btn btn-ghost">Clear</Link>}
      </form>

      <div className="admin-list-head">
        <p className="text-sm text-muted">
          {matching === 0
            ? "No matching applications"
            : `Showing ${from + 1}–${Math.min(from + PAGE_SIZE, matching)} of ${matching}${filtered ? " matching" : ""}`}
        </p>
        {/* Plain link (not next/link) so the browser downloads the file. */}
        <a href={`/admin/export${filtersToQuery(filters)}`} className="btn btn-ghost btn-sm">
          <Download size={14} /> Export {filtered ? "filtered" : "all"} to CSV
        </a>
      </div>

      {error && <div className="form-errors mb-6">Could not load applications: {error.message}</div>}

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th style={{ paddingLeft: "0.75rem" }}>Application ID</th>
              <th>Applicant</th>
              <th>Category</th>
              <th>Submitted</th>
              <th>Payment</th>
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
                <td>
                  <span className={r.payment_verified ? "badge badge-green" : "badge badge-grey"}>
                    {r.payment_verified ? "Confirmed" : "Not checked"}
                  </span>
                </td>
                <td><span className={STATUS_BADGE[r.status] ?? "badge badge-grey"}>{statusLabel(r.status)}</span></td>
              </tr>
            ))}
            {rows.length === 0 && !error && (
              <tr><td colSpan={6} className="text-center text-muted" style={{ padding: "3rem 0" }}>No applications found.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {pages > 1 && (
        <nav className="admin-pager" aria-label="Pages">
          {page > 1 ? (
            <Link href={`/admin${filtersToQuery(filters, { page: page - 1 })}`} className="btn btn-ghost btn-sm">
              <ChevronLeft size={14} /> Previous
            </Link>
          ) : <span />}
          <span className="text-sm text-muted">Page {page} of {pages}</span>
          {page < pages ? (
            <Link href={`/admin${filtersToQuery(filters, { page: page + 1 })}`} className="btn btn-ghost btn-sm">
              Next <ChevronRight size={14} />
            </Link>
          ) : <span />}
        </nav>
      )}
      <div style={{ height: "4rem" }} />
    </div>
  );
}
