export default function HomePage() {
  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      minHeight: "100vh",
      background: "#F8F9FB",
      fontFamily: "system-ui, sans-serif",
      color: "#191C1E",
      padding: 24,
    }}>
      <img
        src="/docevo-logo.svg"
        alt="Docevo"
        width={72}
        height={72}
        style={{ marginBottom: 20 }}
      />
      <h1 style={{ fontSize: 32, fontWeight: 700, color: "#003FD7", margin: "0 0 8px" }}>
        Docevo
      </h1>
      <p style={{ fontSize: 16, color: "#64748B", margin: "0 0 24px" }}>
        Document sharing powered by Docevo
      </p>
      <p style={{ fontSize: 14, color: "#94A3B8", textAlign: "center", maxWidth: 360, margin: 0 }}>
        If you received a share link, paste the full URL in your browser to view the document.
      </p>
    </div>
  );
}
