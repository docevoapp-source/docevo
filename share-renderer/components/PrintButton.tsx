"use client";

import { useState } from "react";

interface PrintButtonProps {
  docName: string;
  token: string;
  password?: string;
}

export default function PrintButton({ docName, token, password }: PrintButtonProps) {
  const [generating, setGenerating] = useState(false);

  const handleExport = async () => {
    setGenerating(true);
    try {
      const params = new URLSearchParams();
      if (password) params.set("p", password);
      const url = `/api/pdf/${token}${params.toString() ? `?${params}` : ""}`;

      const response = await fetch(url);
      if (!response.ok) throw new Error("PDF generation failed");

      const blob = await response.blob();
      const downloadUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = downloadUrl;
      a.download = `${docName || "document"}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(downloadUrl);
    } catch (err) {
      console.error("PDF export failed:", err);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div style={{
      position: "sticky",
      top: 0,
      zIndex: 100,
      background: "#FFFFFF",
      borderBottom: "1px solid #E2E8F0",
      padding: "10px 24px",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <img src="/docevo-logo.svg" alt="Docevo" width={28} height={28} />
        <span style={{ fontSize: 14, color: "#64748B", fontFamily: "system-ui, sans-serif" }}>
          {docName}
        </span>
      </div>
      <button
        onClick={handleExport}
        disabled={generating}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "8px 20px",
          fontSize: 14,
          fontWeight: 600,
          color: "#FFFFFF",
          background: generating ? "#64748B" : "#003FD7",
          border: "none",
          borderRadius: 10,
          cursor: generating ? "not-allowed" : "pointer",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        {generating ? (
          <>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ animation: "spin 1s linear infinite" }}>
              <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
            </svg>
            Generating…
          </>
        ) : (
          <>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="7 10 12 15 17 10"/>
              <line x1="12" y1="15" x2="12" y2="3"/>
            </svg>
            Export PDF
          </>
        )}
      </button>
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}
