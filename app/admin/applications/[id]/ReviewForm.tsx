"use client";

import { useActionState, useState } from "react";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { APPLICATION_STATUSES } from "@/lib/application-config";
import { updateApplication } from "../../actions";

type Props = {
  id: string;
  status: string;
  notes: string;
  paymentVerified: boolean;
  paymentVerifiedNote: string | null;
  hasPaymentProof: boolean;
  /** Statuses that have an applicant email. */
  emailStatuses: string[];
};

export default function ReviewForm({ id, status, notes, paymentVerified, paymentVerifiedNote, hasPaymentProof, emailStatuses }: Props) {
  const [state, action, pending] = useActionState(updateApplication, undefined);
  const [selected, setSelected] = useState(status);
  const willEmail = selected !== status && emailStatuses.includes(selected);

  return (
    <form action={action} className="flex-col gap-4" style={{ maxWidth: 640 }}>
      <input type="hidden" name="id" value={id} />

      <div>
        <label className="form-label" htmlFor="status">Status</label>
        <select id="status" name="status" value={selected} onChange={(e) => setSelected(e.target.value)} className="form-input">
          {APPLICATION_STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
        </select>
      </div>

      {willEmail && (
        <label className="admin-check">
          <input type="checkbox" name="notify_applicant" defaultChecked />
          <span>
            Email the applicant about this change
            <span className="form-hint" style={{ display: "block", marginTop: 0 }}>They get a short, polite update. Your internal notes are never included.</span>
          </span>
        </label>
      )}

      <label className="admin-check">
        <input type="checkbox" name="payment_verified" defaultChecked={paymentVerified} />
        <span>
          Payment confirmed
          <span className="form-hint" style={{ display: "block", marginTop: 0 }}>
            {paymentVerifiedNote ??
              (hasPaymentProof
                ? "Check the proof of payment below against the bank account before ticking."
                : "No proof of payment was uploaded with this application.")}
          </span>
        </span>
      </label>

      <div>
        <label className="form-label" htmlFor="admin_notes">Internal notes</label>
        <textarea id="admin_notes" name="admin_notes" rows={3} defaultValue={notes} className="form-input" />
      </div>

      {state?.error && (
        <div className="form-errors" role="alert"><AlertCircle size={18} /> <span>{state.error}</span></div>
      )}
      {state?.ok && !state.error && (
        <div className="form-success" role="status"><CheckCircle2 size={18} /> <span>{state.message}</span></div>
      )}

      <div>
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending ? <><Loader2 size={16} className="animate-spin" /> Saving…</> : "Save"}
        </button>
      </div>
    </form>
  );
}
