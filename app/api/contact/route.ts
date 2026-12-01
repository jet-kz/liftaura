import { NOTIFY_EMAIL, emailLayout, rowsTable, sendMail } from "@/lib/email";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SUBJECTS: Record<string, string> = {
  partnership: "Corporate Partnership",
  sponsor: "Sponsor an Applicant",
  volunteer: "Volunteer / Review",
  donate: "Donation Inquiry",
  general: "General Inquiry",
};

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }
  const s = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
  const name = s(body.name, 200);
  const email = s(body.email, 200);
  const subject = SUBJECTS[s(body.subject, 40)] ?? "General Inquiry";
  const message = s(body.message, 5000);

  if (!name || !message || !EMAIL_RE.test(email)) {
    return Response.json({ error: "Please fill in your name, a valid email and a message." }, { status: 400 });
  }

  const rows: [string, string][] = [
    ["Name", name],
    ["Email", email],
    ["Topic", subject],
    ["Message", message],
  ];

  try {
    await sendMail({
      to: NOTIFY_EMAIL,
      replyTo: email,
      subject: `Website message: ${subject} — ${name}`,
      text: rows.map(([k, v]) => `${k}: ${v}`).join("\n"),
      html: emailLayout("New message from the website", rowsTable(rows)),
    });
  } catch (err) {
    console.error("[contact] email failed", err);
    return Response.json({ error: "We couldn't send your message right now. Please email us directly." }, { status: 500 });
  }
  return Response.json({ ok: true });
}
