"use client";

import { useRef, useState } from "react";
import { CheckCircle2, CloudUpload, Eye, FileText, Loader2, RefreshCw, Trash2, X, AlertCircle } from "lucide-react";
import {
  ALLOWED_FILE_TYPES,
  FILE_ACCEPT,
  MAX_FILE_SIZE,
  formatBytes,
  type DocumentSlot,
} from "@/lib/application-config";

export type UploadState = {
  status: "uploading" | "done" | "error";
  progress: number;
  name: string;
  size: number;
  type: string;
  path?: string;
  previewUrl?: string;
  error?: string;
};

type Props = {
  index: number;
  slot: DocumentSlot;
  draftId: string;
  value?: UploadState;
  onChange: (state: UploadState | undefined) => void;
  highlightMissing?: boolean;
};

const BADGE: Record<DocumentSlot["requirement"], { text: string; className: string }> = {
  required: { text: "Required", className: "badge badge-red" },
  conditional: { text: "Conditional", className: "badge badge-amber" },
  optional: { text: "Optional", className: "badge badge-grey" },
};

function uploadWithProgress(url: string, file: File, onProgress: (pct: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    xhr.setRequestHeader("x-upsert", "false");
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(`Upload failed (${xhr.status})`)));
    xhr.onerror = () => reject(new Error("Network error during upload"));
    const form = new FormData();
    form.append("cacheControl", "3600");
    form.append("", file);
    xhr.send(form);
  });
}

async function deleteDraft(draftId: string, path?: string) {
  if (!path) return;
  try {
    await fetch("/api/uploads", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ draftId, path }),
    });
  } catch {
    /* best effort */
  }
}

export default function DocumentUpload({ index, slot, draftId, value, onChange, highlightMissing }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const badge = BADGE[slot.requirement];

  const pick = () => inputRef.current?.click();

  const handleFile = async (file: File) => {
    if (!ALLOWED_FILE_TYPES[file.type]) {
      onChange({ status: "error", progress: 0, name: file.name, size: file.size, type: file.type, error: "Only PDF, JPG and PNG files are allowed." });
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      onChange({ status: "error", progress: 0, name: file.name, size: file.size, type: file.type, error: `File is too large (${formatBytes(file.size)}). Maximum is 5 MB.` });
      return;
    }

    const previous = value;
    const previewUrl = URL.createObjectURL(file);
    const base: UploadState = { status: "uploading", progress: 0, name: file.name, size: file.size, type: file.type, previewUrl };
    onChange(base);

    try {
      const res = await fetch("/api/uploads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ draftId, slot: slot.id, contentType: file.type, size: file.size }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");

      await uploadWithProgress(data.uploadUrl, file, (progress) => onChange({ ...base, progress }));
      onChange({ ...base, status: "done", progress: 100, path: data.path });

      // A replaced file is no longer needed.
      if (previous?.previewUrl) URL.revokeObjectURL(previous.previewUrl);
      if (previous?.path) deleteDraft(draftId, previous.path);
    } catch (err) {
      onChange({ ...base, status: "error", error: err instanceof Error ? err.message : "Upload failed. Please try again." });
    }
  };

  const remove = () => {
    if (value?.previewUrl) URL.revokeObjectURL(value.previewUrl);
    deleteDraft(draftId, value?.path);
    onChange(undefined);
  };

  const preview = () => {
    if (!value?.previewUrl) return;
    if (value.type === "application/pdf") window.open(value.previewUrl, "_blank", "noopener");
    else setPreviewOpen(true);
  };

  const missing = highlightMissing && slot.requirement === "required" && value?.status !== "done";

  return (
    <div className="upload-field" id={`doc-${slot.id}`}>
      <h4 className="upload-title">
        {index}. {slot.label}
      </h4>
      <span className={badge.className}>{badge.text}</span>
      <p className="upload-desc">{slot.description}</p>

      <input
        ref={inputRef}
        type="file"
        accept={FILE_ACCEPT}
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f) handleFile(f);
        }}
      />

      {!value || value.status === "error" ? (
        <button
          type="button"
          onClick={pick}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const f = e.dataTransfer.files?.[0];
            if (f) handleFile(f);
          }}
          className={`dropzone ${missing ? "dropzone-missing" : ""}`}
        >
          <CloudUpload size={22} />
          <span className="dropzone-title">Choose a file to upload</span>
          <span className="dropzone-hint">PDF, JPG or PNG · max 5 MB</span>
        </button>
      ) : (
        <div className={`upload-file ${value.status === "done" ? "is-done" : ""}`}>
          <div className="upload-file-icon">
            {value.status === "done" ? (
              <CheckCircle2 size={22} className="text-green" />
            ) : (
              <Loader2 size={22} className="animate-spin" />
            )}
          </div>
          <div className="upload-file-body">
            <p className="upload-file-name">
              <FileText size={14} /> <span>{value.name}</span>
            </p>
            {value.status === "uploading" ? (
              <>
                <div className="progress">
                  <div className="progress-bar" style={{ width: `${value.progress}%` }} />
                </div>
                <p className="upload-file-meta">Uploading… {value.progress}%</p>
              </>
            ) : (
              <p className="upload-file-meta text-green">Uploaded · {formatBytes(value.size)}</p>
            )}
          </div>
          {value.status === "done" && (
            <div className="upload-actions">
              <button type="button" onClick={preview} aria-label={`Preview ${slot.label}`}>
                <Eye size={15} /> <span>Preview</span>
              </button>
              <button type="button" onClick={pick} aria-label={`Replace ${slot.label}`}>
                <RefreshCw size={15} /> <span>Replace</span>
              </button>
              <button type="button" onClick={remove} className="danger" aria-label={`Remove ${slot.label}`}>
                <Trash2 size={15} /> <span>Remove</span>
              </button>
            </div>
          )}
        </div>
      )}

      {value?.status === "error" && (
        <p className="upload-error">
          <AlertCircle size={14} /> {value.error}
        </p>
      )}
      {missing && !value && <p className="upload-error"><AlertCircle size={14} /> This document is required.</p>}

      {previewOpen && value?.previewUrl && (
        <div className="lightbox" role="dialog" aria-modal="true" onClick={() => setPreviewOpen(false)}>
          <button type="button" className="lightbox-close" aria-label="Close preview" onClick={() => setPreviewOpen(false)}>
            <X size={22} />
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value.previewUrl} alt={slot.label} onClick={(e) => e.stopPropagation()} />
        </div>
      )}
    </div>
  );
}
