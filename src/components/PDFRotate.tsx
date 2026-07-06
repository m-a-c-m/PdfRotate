"use client";

import { useRef, useState } from "react";
import { FiUploadCloud, FiDownload, FiRotateCw, FiAlertCircle } from "react-icons/fi";

interface Props { locale?: string; }

export default function PDFRotate({ locale = "es" }: Props) {
  const isEs = locale === "es";
  const [file, setFile] = useState<File | null>(null);
  const [angle, setAngle] = useState(90);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const run = async () => {
    if (!file) return;
    setBusy(true); setError("");
    try {
      const { PDFDocument, degrees } = await import("pdf-lib");
      const bytes = new Uint8Array(await file.arrayBuffer());
      const doc = await PDFDocument.load(bytes);
      doc.getPages().forEach((p) => p.setRotation(degrees((p.getRotation().angle + angle) % 360)));
      const out = await doc.save();
      const blob = new Blob([out as unknown as BlobPart], { type: "application/pdf" });
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = file.name.replace(/\.pdf$/i, "") + "-rotated.pdf"; a.click(); URL.revokeObjectURL(a.href);
    } catch { setError(isEs ? "No se pudo procesar el PDF." : "Could not process the PDF."); }
    setBusy(false);
  };

  return (
    <div className="space-y-5">
      <div onClick={() => inputRef.current?.click()} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files?.[0]; if (f?.type === "application/pdf") { setFile(f); setError(""); } }} className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border/40 bg-surface/30 px-6 py-12 text-center hover:border-primary/40">
        <FiUploadCloud className="text-3xl text-primary/70" />
        <p className="text-sm font-medium text-text">{file ? file.name : (isEs ? "Sube un PDF" : "Upload a PDF")}</p>
        <p className="text-xs text-text-muted/60">{isEs ? "100% en tu navegador" : "100% in your browser"}</p>
        <input ref={inputRef} type="file" accept="application/pdf" className="hidden" onChange={(e) => { setFile(e.target.files?.[0] ?? null); setError(""); }} />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-text-muted">{isEs ? "Girar" : "Rotate"}</span>
        {[90, 180, 270].map((a) => (
          <button key={a} onClick={() => setAngle(a)} className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${angle === a ? "border-primary/50 bg-primary/15 text-primary" : "border-border/30 bg-surface/40 text-text-muted"}`}>{a}°</button>
        ))}
      </div>
      {error && <div className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400"><FiAlertCircle /> {error}</div>}
      <button onClick={run} disabled={!file || busy} className="flex items-center gap-2 rounded-xl border border-primary/30 bg-primary/10 px-5 py-2.5 text-sm font-semibold text-primary hover:bg-primary/20 disabled:opacity-40">
        {busy ? <FiRotateCw className="animate-spin" /> : <FiDownload />} {busy ? (isEs ? "Procesando…" : "Processing…") : (isEs ? "Girar y descargar" : "Rotate & download")}
      </button>
    </div>
  );
}
