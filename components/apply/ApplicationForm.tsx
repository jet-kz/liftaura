"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2, AlertCircle, Copy, Check } from "lucide-react";
import {
  ANSWER_FIELDS,
  CATEGORIES,
  EDUCATION_LEVELS,
  GENERAL_DOCUMENTS,
  PAYMENT_DOCUMENT,
  categoryLabel,
  getCategoryDocuments,
  type CategoryId,
} from "@/lib/application-config";
import DocumentUpload, { type UploadState } from "./DocumentUpload";
import PaymentDetails from "./PaymentDetails";

const STEPS = ["Personal", "Category", "Background", "Request", "Merit", "Documents"];

type FormState = {
  fullName: string; gender: string; dob: string; phone: string; email: string; state: string; lga: string; occupation: string;
  supportCategory: CategoryId | ""; educationLevel: string; otherCategory: string;
  aboutSelf: string; goals: string; challenges: string;
  specificSupport: string; supportHelp: string; impact: string;
  whySelected: string; stepsTaken: string; receivedSupportBefore: "yes" | "no"; previousSupportDetails: string;
};

const INITIAL: FormState = {
  fullName: "", gender: "", dob: "", phone: "", email: "", state: "", lga: "", occupation: "",
  supportCategory: "", educationLevel: "", otherCategory: "",
  aboutSelf: "", goals: "", challenges: "",
  specificSupport: "", supportHelp: "", impact: "",
  whySelected: "", stepsTaken: "", receivedSupportBefore: "no", previousSupportDetails: "",
};

const ANSWER_LABELS = Object.fromEntries(ANSWER_FIELDS.map((f) => [f.key, f.label]));

function newDraftId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  // Fallback for non-secure contexts (plain http), RFC 4122 v4 format.
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <div>
      <label className="form-label">{label}</label>
      {children}
      {hint && <p className="form-hint">{hint}</p>}
    </div>
  );
}

export default function ApplicationForm() {
  const [draftId] = useState(newDraftId);
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<FormState>(INITIAL);
  const [docs, setDocs] = useState<Record<string, UploadState>>({});
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [showMissingDocs, setShowMissingDocs] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ applicationId: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const update = <K extends keyof FormState>(field: K, value: FormState[K]) => setForm((f) => ({ ...f, [field]: value }));

  const setDoc = useCallback((slotId: string, state: UploadState | undefined) => {
    setDocs((prev) => {
      const next = { ...prev };
      if (state) next[slotId] = state;
      else delete next[slotId];
      return next;
    });
  }, []);

  const categoryDocs = useMemo(
    () => (form.supportCategory ? getCategoryDocuments(form.supportCategory, form.educationLevel) : []),
    [form.supportCategory, form.educationLevel]
  );
  const allDocs = useMemo(() => [...GENERAL_DOCUMENTS, ...categoryDocs, PAYMENT_DOCUMENT], [categoryDocs]);

  const validate = (s: number): string[] => {
    const e: string[] = [];
    if (s === 1) {
      if (!form.fullName.trim()) e.push("Full name is required.");
      if (!form.gender) e.push("Please select your gender.");
      if (!form.dob) e.push("Date of birth is required.");
      if (!form.phone.trim()) e.push("Phone number is required.");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) e.push("A valid email address is required.");
      if (!form.state.trim()) e.push("State of residence is required.");
      if (!form.lga.trim()) e.push("LGA is required.");
      if (!form.occupation.trim()) e.push("Occupation is required.");
    }
    if (s === 2) {
      if (!form.supportCategory) e.push("Please choose a support category.");
      if (form.supportCategory === "education" && !form.educationLevel) e.push("Please choose undergraduate or graduate scholarship.");
      if (form.supportCategory === "other" && !form.otherCategory.trim()) e.push("Please specify your support category.");
    }
    const answerKeys: Record<number, (keyof FormState)[]> = {
      3: ["aboutSelf", "goals", "challenges"],
      4: ["specificSupport", "supportHelp", "impact"],
      5: ["whySelected", "stepsTaken"],
    };
    for (const key of answerKeys[s] ?? []) {
      if (!String(form[key]).trim()) e.push(`Please answer: ${ANSWER_LABELS[key]}.`);
    }
    if (s === 6) {
      if (Object.values(docs).some((d) => d.status === "uploading")) e.push("Please wait for all uploads to finish.");
      const missing = allDocs.filter((d) => d.requirement === "required" && docs[d.id]?.status !== "done");
      if (missing.length) e.push(`Please upload: ${missing.map((d) => d.label).join(", ")}.`);
      if (!consent) e.push("Please confirm that the information you provided is accurate.");
    }
    return e;
  };

  const scrollToForm = () => document.getElementById("application-form")?.scrollIntoView({ behavior: "smooth", block: "start" });

  const next = () => {
    const e = validate(step);
    setErrors(e);
    if (e.length) return;
    setStep((s) => s + 1);
    scrollToForm();
  };

  const back = () => {
    setErrors([]);
    setStep((s) => s - 1);
    scrollToForm();
  };

  const submit = async () => {
    const e = validate(6);
    setErrors(e);
    setShowMissingDocs(true);
    if (e.length) return;
    setSubmitting(true);
    try {
      const documents = allDocs
        .filter((d) => docs[d.id]?.status === "done")
        .map((d) => ({ slot: d.id, path: docs[d.id].path, name: docs[d.id].name, size: docs[d.id].size, type: docs[d.id].type }));
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, draftId, documents, consent }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Submission failed. Please try again.");
      Object.values(docs).forEach((d) => d.previewUrl && URL.revokeObjectURL(d.previewUrl));
      setResult({ applicationId: data.applicationId });
      scrollToForm();
    } catch (err) {
      setErrors([err instanceof Error ? err.message : "Submission failed. Please try again."]);
    } finally {
      setSubmitting(false);
    }
  };

  if (result) {
    return (
      <div className="success-panel">
        <CheckCircle2 size={48} className="text-green mx-auto mb-5" />
        <h3 className="text-2xl font-bold mb-3">Application submitted</h3>
        <p className="text-muted mb-6 max-w-500 mx-auto">
          Thank you, {form.fullName.split(" ")[0]}. Your application for {categoryLabel(form.supportCategory, form.educationLevel, form.otherCategory)} has been received.
          A confirmation has been sent to <strong>{form.email}</strong>.
        </p>
        <p className="form-label" style={{ marginBottom: "0.25rem" }}>Your application ID</p>
        <div className="app-id">
          <span>{result.applicationId}</span>
          <button
            type="button"
            aria-label="Copy application ID"
            onClick={() => {
              navigator.clipboard?.writeText(result.applicationId);
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            }}
          >
            {copied ? <Check size={16} /> : <Copy size={16} />}
          </button>
        </div>
        <p className="text-sm text-muted mt-6">Keep this ID for your records. We will contact you if you are shortlisted.</p>
      </div>
    );
  }

  return (
    <div id="application-form" style={{ scrollMarginTop: "6rem" }}>
      {/* Progress */}
      <div className="stepper mb-10">
        <div className="stepper-labels">
          {STEPS.map((label, i) => (
            <span key={label} className={step >= i + 1 ? "is-active" : ""}>
              <b>{i + 1}</b>
              <em>{label}</em>
            </span>
          ))}
        </div>
        <div className="stepper-track">
          <div className="stepper-fill" style={{ width: `${(step / STEPS.length) * 100}%` }} />
        </div>
      </div>

      <div className="flex-col gap-6">
        {step === 1 && (
          <>
            <h3 className="form-section-title">Personal information</h3>
            <div className="form-row">
              <Field label="Full name">
                <input className="form-input" value={form.fullName} onChange={(e) => update("fullName", e.target.value)} placeholder="As shown on your ID" autoComplete="name" />
              </Field>
              <Field label="Gender">
                <select className="form-input" value={form.gender} onChange={(e) => update("gender", e.target.value)}>
                  <option value="">Select gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </Field>
            </div>
            <div className="form-row">
              <Field label="Date of birth">
                <input className="form-input" type="date" value={form.dob} onChange={(e) => update("dob", e.target.value)} />
              </Field>
              <Field label="Phone number">
                <input className="form-input" type="tel" value={form.phone} onChange={(e) => update("phone", e.target.value)} placeholder="080 0000 0000" autoComplete="tel" />
              </Field>
            </div>
            <Field label="Email address" hint="Your confirmation and application ID will be sent here.">
              <input className="form-input" type="email" value={form.email} onChange={(e) => update("email", e.target.value)} placeholder="you@example.com" autoComplete="email" />
            </Field>
            <div className="form-row">
              <Field label="State of residence">
                <input className="form-input" value={form.state} onChange={(e) => update("state", e.target.value)} placeholder="Delta" />
              </Field>
              <Field label="Local Government Area (LGA)">
                <input className="form-input" value={form.lga} onChange={(e) => update("lga", e.target.value)} placeholder="Warri South" />
              </Field>
            </div>
            <Field label="Occupation">
              <input className="form-input" value={form.occupation} onChange={(e) => update("occupation", e.target.value)} placeholder="Student / Professional / Business owner" />
            </Field>
          </>
        )}

        {step === 2 && (
          <>
            <h3 className="form-section-title">Category of support</h3>
            <div className="choice-list">
              {CATEGORIES.map((cat) => (
                <label key={cat.id} className={`choice ${form.supportCategory === cat.id ? "is-selected" : ""}`}>
                  <input
                    type="radio"
                    name="category"
                    checked={form.supportCategory === cat.id}
                    onChange={() => setForm((f) => ({ ...f, supportCategory: cat.id, educationLevel: cat.id === "education" ? f.educationLevel : "" }))}
                  />
                  <span>
                    <strong>{cat.label}</strong>
                    <small>{cat.description}</small>
                  </span>
                </label>
              ))}
            </div>

            {form.supportCategory === "education" && (
              <div className="animate-in fade-in slide-in-from-top-1">
                <label className="form-label">Scholarship type</label>
                <div className="choice-list">
                  {EDUCATION_LEVELS.map((lvl) => (
                    <label key={lvl.id} className={`choice ${form.educationLevel === lvl.id ? "is-selected" : ""}`}>
                      <input type="radio" name="educationLevel" checked={form.educationLevel === lvl.id} onChange={() => update("educationLevel", lvl.id)} />
                      <span>
                        <strong>{lvl.label}</strong>
                        <small>{lvl.description}</small>
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {form.supportCategory === "other" && (
              <Field label="Please specify">
                <input className="form-input" value={form.otherCategory} onChange={(e) => update("otherCategory", e.target.value)} placeholder="Tell us the type of support" />
              </Field>
            )}
          </>
        )}

        {step === 3 && (
          <>
            <h3 className="form-section-title">Applicant background</h3>
            <Field label="Tell us about yourself">
              <textarea className="form-input" rows={4} value={form.aboutSelf} onChange={(e) => update("aboutSelf", e.target.value)} placeholder="Your background, family, education or work…" />
            </Field>
            <Field label="What are your current goals or aspirations?">
              <textarea className="form-input" rows={4} value={form.goals} onChange={(e) => update("goals", e.target.value)} placeholder="Where do you see yourself in the next 2–5 years?" />
            </Field>
            <Field label="What challenge are you currently facing?">
              <textarea className="form-input" rows={4} value={form.challenges} onChange={(e) => update("challenges", e.target.value)} placeholder="Be specific about the difficulties you are facing…" />
            </Field>
          </>
        )}

        {step === 4 && (
          <>
            <h3 className="form-section-title">Support request</h3>
            <Field label="What specific support are you requesting?">
              <textarea className="form-input" rows={4} value={form.specificSupport} onChange={(e) => update("specificSupport", e.target.value)} placeholder="E.g. tuition, exam fees, business equipment…" />
            </Field>
            <Field label="How will this support help you?">
              <textarea className="form-input" rows={4} value={form.supportHelp} onChange={(e) => update("supportHelp", e.target.value)} />
            </Field>
            <Field label="What impact will this support have on your life, career, business or community?">
              <textarea className="form-input" rows={4} value={form.impact} onChange={(e) => update("impact", e.target.value)} />
            </Field>
          </>
        )}

        {step === 5 && (
          <>
            <h3 className="form-section-title">Merit assessment</h3>
            <Field label="Why should you be selected for this opportunity?">
              <textarea className="form-input" rows={4} value={form.whySelected} onChange={(e) => update("whySelected", e.target.value)} />
            </Field>
            <Field label="What steps have you already taken toward this goal?">
              <textarea className="form-input" rows={4} value={form.stepsTaken} onChange={(e) => update("stepsTaken", e.target.value)} />
            </Field>
            <div>
              <label className="form-label">Have you received similar support before?</label>
              <div className="flex gap-8">
                {(["yes", "no"] as const).map((v) => (
                  <label key={v} className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" name="prevSupport" checked={form.receivedSupportBefore === v} onChange={() => update("receivedSupportBefore", v)} />
                    <span className="capitalize">{v}</span>
                  </label>
                ))}
              </div>
            </div>
            {form.receivedSupportBefore === "yes" && (
              <Field label="Please give details">
                <textarea className="form-input" rows={3} value={form.previousSupportDetails} onChange={(e) => update("previousSupportDetails", e.target.value)} />
              </Field>
            )}
          </>
        )}

        {step === 6 && (
          <>
            <div>
              <h3 className="form-section-title">Document upload</h3>
              <p className="text-muted text-sm">
                Upload each document separately. Accepted formats: PDF, JPG or PNG, up to 5 MB each. You can preview, replace or remove a file before submitting.
                Your documents are stored privately and are only visible to authorised Liftaura administrators.
              </p>
            </div>

            <div>
              <p className="eyebrow" style={{ marginBottom: "1.25rem" }}>General documents</p>
              <div className="flex-col gap-8">
                {GENERAL_DOCUMENTS.map((slot, i) => (
                  <DocumentUpload
                    key={slot.id}
                    index={i + 1}
                    slot={slot}
                    draftId={draftId}
                    value={docs[slot.id]}
                    onChange={(s) => setDoc(slot.id, s)}
                    highlightMissing={showMissingDocs}
                  />
                ))}
              </div>
            </div>

            {categoryDocs.length > 0 && (
              <div className="mt-8">
                <p className="eyebrow" style={{ marginBottom: "1.25rem" }}>
                  {categoryLabel(form.supportCategory, form.educationLevel)} documents
                </p>
                <div className="flex-col gap-8">
                  {categoryDocs.map((slot, i) => (
                    <DocumentUpload
                      key={`${form.supportCategory}-${slot.id}`}
                      index={GENERAL_DOCUMENTS.length + i + 1}
                      slot={slot}
                      draftId={draftId}
                      value={docs[slot.id]}
                      onChange={(s) => setDoc(slot.id, s)}
                      highlightMissing={showMissingDocs}
                    />
                  ))}
                </div>
              </div>
            )}

            <div className="mt-8 flex-col gap-6">
              <PaymentDetails />
              <DocumentUpload
                index={GENERAL_DOCUMENTS.length + categoryDocs.length + 1}
                slot={PAYMENT_DOCUMENT}
                draftId={draftId}
                value={docs[PAYMENT_DOCUMENT.id]}
                onChange={(s) => setDoc(PAYMENT_DOCUMENT.id, s)}
                highlightMissing={showMissingDocs}
              />
            </div>

            <label className="flex items-start gap-3 cursor-pointer mt-4 text-sm">
              <input type="checkbox" className="mt-1" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
              <span>
                I confirm that the information and documents I have provided are true and accurate, and I agree to the{" "}
                <Link href="/terms" className="link">Terms and Conditions</Link>.
              </span>
            </label>
          </>
        )}

        {errors.length > 0 && (
          <div className="form-errors" role="alert">
            <AlertCircle size={18} />
            <ul>
              {errors.map((e) => <li key={e}>{e}</li>)}
            </ul>
          </div>
        )}

        <div className="flex gap-3 pt-2">
          {step > 1 && (
            <button type="button" onClick={back} className="btn btn-ghost flex-1" disabled={submitting}>
              <ArrowLeft size={16} /> Back
            </button>
          )}
          {step < STEPS.length ? (
            <button type="button" onClick={next} className="btn btn-primary flex-[2]">
              Continue <ArrowRight size={16} />
            </button>
          ) : (
            <button type="button" onClick={submit} className="btn btn-primary flex-[2]" disabled={submitting || !draftId}>
              {submitting ? <><Loader2 size={16} className="animate-spin" /> Submitting…</> : <>Submit application <CheckCircle2 size={16} /></>}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
