"use client";

import { useState } from "react";
import Image from "next/image";
import { Mail, MapPin, Phone, Send, ArrowRight, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import DonateSection from "@/components/DonateSection";
import { SITE } from "@/lib/application-config";

const EMPTY = { name: "", email: "", subject: "", message: "" };

export default function ContactPage() {
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  const update = (field: keyof typeof EMPTY, value: string) => setForm((f) => ({ ...f, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      setStatus("sent");
      setForm(EMPTY);
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Something went wrong.");
    }
  };

  const contactItems = [
    { icon: Mail, title: "Email us", info: SITE.email, href: `mailto:${SITE.email}` },
    { icon: Phone, title: "Call us", info: SITE.phone, href: `tel:${SITE.phone}` },
    { icon: MapPin, title: "Find us", info: SITE.location },
  ];

  const getInvolved = [
    "Partner as an organization",
    "Sponsor an applicant cohort",
    "Volunteer as a reviewer",
    "Donate to the initiative",
    "Host a community event",
  ];

  return (
    <>
      {/* HERO */}
      <section className="bg-dark hero-wrapper w-full hero-half">
        <div className="absolute inset-0 z-0">
          <Image src="/community.jpg" alt="Community" fill className="object-cover object-center" priority quality={90} />
        </div>
        <div className="absolute inset-0 z-0 hero-gradient-home" />
        <div className="container hero-content w-full text-center mt-8">
          <span className="eyebrow">Contact</span>
          <h1 className="hero-title mb-4 max-w-700 mx-auto text-primary">
            Let&apos;s build the <span className="gradient-text">future together</span>
          </h1>
          <p className="section-desc max-w-500 mx-auto text-secondary">
            Whether you&apos;re interested in partnering, volunteering, or learning more — we&apos;d love to hear from you.
          </p>
        </div>
      </section>

      {/* CONTACT */}
      <section className="section bg-white">
        <div className="container">
          <div className="grid-2" style={{ alignItems: "start" }}>
            <div>
              <span className="eyebrow">Get in touch</span>
              <h2 className="section-title">We&apos;re here to help</h2>
              <div className="contact-box mt-8">
                {contactItems.map(({ icon: Icon, title, info, href }) => (
                  <div key={title} className="contact-box-item">
                    <Icon size={20} className="feature-icon" style={{ marginBottom: 0 }} />
                    <div>
                      <h3 className="contact-box-header">{title}</h3>
                      {href ? (
                        <a href={href} className="text-secondary link-plain">{info}</a>
                      ) : (
                        <p className="text-secondary">{info}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="contact-card-alt">
                <h3 className="mb-3 font-semibold text-dark">Ways to get involved</h3>
                <div className="flex-col gap-2">
                  {getInvolved.map((item) => (
                    <div key={item} className="flex items-center gap-2 text-sm">
                      <ArrowRight size={13} style={{ color: "var(--blue-500)", flexShrink: 0 }} />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <h3 className="form-section-title" style={{ marginBottom: "0.25rem" }}>Send a message</h3>
              <p className="text-sm text-muted mb-6">Your message goes straight to our inbox. We&apos;ll reply by email.</p>

              {status === "sent" && (
                <div className="form-success mb-5" role="status">
                  <CheckCircle2 size={18} /> Thank you! Your message has been sent. We&apos;ll be in touch.
                </div>
              )}
              {status === "error" && (
                <div className="form-errors mb-5" role="alert">
                  <AlertCircle size={18} /> <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="flex-col gap-4">
                <div className="form-row">
                  <div>
                    <label className="form-label" htmlFor="c-name">Name</label>
                    <input id="c-name" className="form-input" required value={form.name} onChange={(e) => update("name", e.target.value)} placeholder="Your full name" />
                  </div>
                  <div>
                    <label className="form-label" htmlFor="c-email">Email</label>
                    <input id="c-email" className="form-input" type="email" required value={form.email} onChange={(e) => update("email", e.target.value)} placeholder="you@example.com" />
                  </div>
                </div>
                <div>
                  <label className="form-label" htmlFor="c-subject">Subject</label>
                  <select id="c-subject" required value={form.subject} onChange={(e) => update("subject", e.target.value)} className="form-input">
                    <option value="" disabled>Select a topic</option>
                    <option value="partnership">Corporate Partnership</option>
                    <option value="sponsor">Sponsor an Applicant</option>
                    <option value="volunteer">Volunteer / Review</option>
                    <option value="donate">Donation Inquiry</option>
                    <option value="general">General Inquiry</option>
                  </select>
                </div>
                <div>
                  <label className="form-label" htmlFor="c-message">Message</label>
                  <textarea id="c-message" className="form-input" required rows={5} value={form.message} onChange={(e) => update("message", e.target.value)} placeholder="Tell us how you'd like to get involved…" />
                </div>
                <button type="submit" className="btn btn-primary w-full" disabled={status === "sending"}>
                  {status === "sending" ? <><Loader2 size={15} className="animate-spin" /> Sending…</> : <><Send size={15} /> Send message</>}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      <DonateSection />
    </>
  );
}
