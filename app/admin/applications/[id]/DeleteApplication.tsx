"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { Loader2, Trash2 } from "lucide-react";
import { deleteApplication } from "../../actions";

function SubmitButton({ disabled }: { disabled: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn btn-danger" disabled={disabled || pending}>
      {pending ? <><Loader2 size={16} className="animate-spin" /> Deleting…</> : <><Trash2 size={15} /> Delete permanently</>}
    </button>
  );
}

export default function DeleteApplication({ id, applicationId }: { id: string; applicationId: string }) {
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const matches = typed.trim().toUpperCase() === applicationId;

  if (!open) {
    return (
      <button type="button" className="btn btn-ghost btn-sm admin-danger-text" onClick={() => setOpen(true)}>
        <Trash2 size={14} /> Delete this application
      </button>
    );
  }

  return (
    <form action={deleteApplication} className="admin-danger flex-col gap-4" style={{ maxWidth: 640 }}>
      <input type="hidden" name="id" value={id} />
      <p className="text-sm">
        This permanently deletes the application and all uploaded documents. It cannot be undone. Type{" "}
        <strong>{applicationId}</strong> to confirm.
      </p>
      <input
        name="confirm_id"
        value={typed}
        onChange={(e) => setTyped(e.target.value)}
        className="form-input"
        placeholder={applicationId}
        autoComplete="off"
        autoFocus
      />
      <div className="flex flex-wrap gap-3">
        <SubmitButton disabled={!matches} />
        <button type="button" className="btn btn-ghost" onClick={() => { setOpen(false); setTyped(""); }}>Cancel</button>
      </div>
    </form>
  );
}
