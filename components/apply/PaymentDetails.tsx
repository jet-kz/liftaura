"use client";

import { useState } from "react";
import { Check, Copy, Landmark } from "lucide-react";
import { SITE } from "@/lib/application-config";

/** Bank account applicants pay into, shown on the final step before they submit. */
export default function PaymentDetails() {
  const [copied, setCopied] = useState(false);
  const { accountNumber, accountName, bankName } = SITE.payment;

  const copy = () => {
    navigator.clipboard?.writeText(accountNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="pay-box">
      <p className="pay-box-head">
        <Landmark size={18} /> Payment details
      </p>
      <p className="pay-box-note">Make your payment by bank transfer to the account below before submitting your application.</p>

      <div className="pay-rows">
        <div>
          <p className="pay-label">Account number</p>
          <div className="flex items-center gap-3">
            <p className="pay-number">{accountNumber}</p>
            <button type="button" onClick={copy} className="copy-btn" aria-label="Copy account number">
              {copied ? <Check size={14} /> : <Copy size={14} />}
              <span>{copied ? "Copied" : "Copy"}</span>
            </button>
          </div>
        </div>
        <div>
          <p className="pay-label">Account name</p>
          <p className="pay-value">{accountName}</p>
        </div>
        {bankName && (
          <div>
            <p className="pay-label">Bank</p>
            <p className="pay-value">{bankName}</p>
          </div>
        )}
      </div>
    </div>
  );
}
