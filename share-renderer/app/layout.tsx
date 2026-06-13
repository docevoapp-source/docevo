import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Docevo — Shared Document",
  description: "View a document shared via Docevo",
  icons: { icon: "/docevo-logo.svg" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif" }}>
        {children}
      </body>
    </html>
  );
}
