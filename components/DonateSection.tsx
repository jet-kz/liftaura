"use client";

import { useState } from "react";
import { Check, Copy, HeartHandshake } from "lucide-react";
import { SITE } from "@/lib/application-config";

export default function DonateSection({ tone = "light" }: { tone?: "light" | "dark" }) {
  const [copied, setCopied] = useState(false);
  const { accountNumber, accountName, bankName } = SITE.donation;

  const copy = () => {
    navigator.clipboard?.writeText(accountNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section id="donate" className={`section ${tone === "dark" ? "bg-dark" : "bg-light"}`} style={{ scrollMarginTop: "4rem" }}>
      <div className="container">
        <div className="grid-2">
          <div>
            <span className="eyebrow">Donate</span>
            <h2 className="section-title">Support someone&apos;s next step</h2>
            <p className="section-desc">
              Every contribution goes into the pool that funds scholarships, healthcare careers, small businesses and community projects.
              Donate by bank transfer to the account below.
            </p>
            <p className="text-sm text-muted mt-4 flex items-center gap-2">
              <HeartHandshake size={16} /> For donation enquiries email {SITE.email}
            </p>
          </div>

          <div className="donate-details">
            <div>
              <p className="donate-label">Account number</p>
              <div className="flex items-center gap-3">
                <p className="donate-number">{accountNumber}</p>
                <button type="button" onClick={copy} className="copy-btn" aria-label="Copy account number">
                  {copied ? <Check size={16} /> : <Copy size={16} />}
                  <span>{copied ? "Copied" : "Copy"}</span>
                </button>
              </div>
            </div>
            <div>
              <p className="donate-label">Account name</p>
              <p className="donate-value">{accountName}</p>
            </div>
            {bankName && (
              <div>
                <p className="donate-label">Bank</p>
                <p className="donate-value">{bankName}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
