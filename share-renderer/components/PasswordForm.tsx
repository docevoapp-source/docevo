"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface PasswordFormProps {
  token: string;
  error: boolean;
}

export default function PasswordForm({ token, error }: PasswordFormProps) {
  const [password, setPassword] = useState("");
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.trim()) {
      router.push(`/${token}?p=${encodeURIComponent(password)}`);
    }
  };

  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      minHeight: "100vh",
      background: "#F8F9FB",
      fontFamily: "system-ui, sans-serif",
      padding: 24,
    }}>
      <div style={{
        background: "#FFFFFF",
        borderRadius: 16,
        padding: 32,
        maxWidth: 400,
        width: "100%",
        boxShadow: "0 2px 12px rgba(0,0,0,0.08)",
        textAlign: "center",
      }}>
        <img src="/docevo-logo.svg" alt="Docevo" width={52} height={52} style={{ marginBottom: 12 }} />
        <div style={{ fontSize: 24, marginBottom: 4 }}>🔒</div>
        <h1 style={{ fontSize: 20, fontWeight: 600, color: "#191C1E", marginBottom: 8 }}>
          Password Protected
        </h1>
        <p style={{ fontSize: 14, color: "#64748B", marginBottom: 24 }}>
          This document requires a password to view.
        </p>

        {error && (
          <div style={{
            background: "#FEF2F2",
            color: "#DC2626",
            padding: "8px 16px",
            borderRadius: 8,
            fontSize: 14,
            marginBottom: 16,
          }}>
            Incorrect password. Please try again.
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password"
            autoFocus
            style={{
              width: "100%",
              padding: "12px 16px",
              fontSize: 16,
              border: "1px solid #E2E8F0",
              borderRadius: 12,
              outline: "none",
              marginBottom: 16,
              boxSizing: "border-box",
            }}
          />
          <button
            type="submit"
            style={{
              width: "100%",
              padding: "12px 24px",
              fontSize: 16,
              fontWeight: 600,
              color: "#FFFFFF",
              background: "#003FD7",
              border: "none",
              borderRadius: 12,
              cursor: "pointer",
            }}
          >
            View Document
          </button>
        </form>
      </div>
      <p style={{ marginTop: 24, fontSize: 12, color: "#999" }}>
        Shared via <a href="https://docevo.app" style={{ color: "#003FD7", textDecoration: "none" }}>Docevo</a>
      </p>
    </div>
  );
}
