import "server-only";
import { SITE } from "@/lib/application-config";
import { emailLayout, escapeHtml } from "@/lib/email";

type Applicant = { fullName: string; applicationId: string; category: string };

/** What the applicant is told for each status. `new` sends nothing. */
const MESSAGES: Record<string, { subject: string; title: string; paragraphs: string[] } | undefined> = {
  under_review: {
    subject: "Your application is under review",
    title: "Your application is under review",
    paragraphs: [
      "Our team has started reviewing your application for {category}.",
      "There is nothing you need to do right now. We will contact you again once the review is complete.",
    ],
  },
  shortlisted: {
    subject: "You have been shortlisted",
    title: "Congratulations, you've been shortlisted",
    paragraphs: [
      "We are pleased to let you know that your application for {category} has been shortlisted.",
      "A member of our team will contact you soon with the next steps. Please keep an eye on your email and phone.",
    ],
  },
  approved: {
    subject: "Your application has been approved",
    title: "Your application has been approved",
    paragraphs: [
      "We are delighted to let you know that your application for {category} has been approved.",
      "Our team will contact you shortly with details of the support and what happens next.",
    ],
  },
  rejected: {
    subject: "Update on your application",
    title: "Update on your application",
    paragraphs: [
      "Thank you for applying for {category}. After careful review, we are unable to offer support on this occasion.",
      "We received many strong applications and this decision does not reflect on your potential. You are welcome to apply again in future programmes.",
    ],
  },
};

export function hasStatusEmail(status: string) {
  return Boolean(MESSAGES[status]);
}

export function buildStatusEmail(status: string, a: Applicant) {
  const m = MESSAGES[status];
  if (!m) return null;
  const paragraphs = m.paragraphs.map((p) => p.replace("{category}", a.category));
  const text = `Dear ${a.fullName},\n\n${paragraphs.join("\n\n")}\n\nApplication ID: ${a.applicationId}\n\n${SITE.name}`;
  const html = emailLayout(
    escapeHtml(m.title),
    `<p style="margin:0 0 16px;font-size:15px;line-height:1.6">Dear ${escapeHtml(a.fullName)},</p>
    ${paragraphs.map((p) => `<p style="margin:0 0 16px;font-size:15px;line-height:1.6">${escapeHtml(p)}</p>`).join("")}
    <p style="margin:8px 0 0;font-size:13px;color:#4a6fa5">Application ID: <strong style="color:#020c1b">${escapeHtml(a.applicationId)}</strong></p>`
  );
  return { subject: `${m.subject} — ${a.applicationId}`, text, html };
}
