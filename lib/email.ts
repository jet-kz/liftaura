import "server-only";
import nodemailer, { type Transporter } from "nodemailer";
import { SITE } from "@/lib/application-config";

export const NOTIFY_EMAIL = process.env.ADMIN_NOTIFY_EMAIL || SITE.email;

let transporter: Transporter | null = null;

function getTransporter() {
  if (transporter) return transporter;
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !user || !pass) {
    throw new Error("SMTP_HOST, SMTP_USER and SMTP_PASS must be set to send email.");
  }
  const port = Number(process.env.SMTP_PORT || 465);
  transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
  return transporter;
}

export async function sendMail(opts: { to: string; subject: string; html: string; text: string; replyTo?: string }) {
  const from = process.env.MAIL_FROM || `"${SITE.name}" <${process.env.SMTP_USER}>`;
  await getTransporter().sendMail({ from, ...opts });
}

export function escapeHtml(value: unknown) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Simple, email-client-safe layout. */
export function emailLayout(title: string, body: string) {
  return `<!doctype html><html><body style="margin:0;padding:0;background:#f4f7fb;font-family:Arial,Helvetica,sans-serif;color:#1e3a5f">
<div style="max-width:620px;margin:0 auto;padding:32px 24px">
  <p style="margin:0 0 24px;font-weight:700;font-size:16px;color:#020c1b">${SITE.name}</p>
  <h1 style="margin:0 0 16px;font-size:22px;line-height:1.3;color:#020c1b">${title}</h1>
  ${body}
  <p style="margin:32px 0 0;font-size:12px;color:#4a6fa5">${SITE.name} · ${SITE.location} · ${SITE.email}</p>
</div></body></html>`;
}

export function rowsTable(rows: [string, string][]) {
  return `<table style="width:100%;border-collapse:collapse;font-size:14px">${rows
    .map(
      ([k, v]) =>
        `<tr><td style="padding:8px 12px 8px 0;vertical-align:top;color:#4a6fa5;width:40%">${escapeHtml(k)}</td><td style="padding:8px 0;vertical-align:top;color:#020c1b;white-space:pre-wrap">${escapeHtml(v)}</td></tr>`
    )
    .join("")}</table>`;
}
