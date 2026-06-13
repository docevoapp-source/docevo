import { fetchShareData } from "@/lib/share";
import { renderDocumentHtml } from "@/lib/renderer";
import PasswordForm from "@/components/PasswordForm";
import PrintButton from "@/components/PrintButton";

interface PageProps {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ p?: string }>;
}

export default async function SharePage({ params, searchParams }: PageProps) {
  const { token } = await params;
  const { p: password } = await searchParams;

  const result = await fetchShareData(token, password ?? undefined);

  if (result.status === "not_found") {
    return <ErrorPage title="Document not found" message="This share link doesn't exist or has been removed." />;
  }

  if (result.status === "expired") {
    return <ErrorPage title="Link expired" message="This share link has expired. Ask the sender for a new link." />;
  }

  if (result.status === "password_required") {
    return <PasswordForm token={token} error={false} />;
  }

  if (result.status === "wrong_password") {
    return <PasswordForm token={token} error={true} />;
  }

  const { document: doc, tenant } = result;

  const docLabel = [doc.template_name, doc.doc_number].filter(Boolean).join(" · ");

  const html = renderDocumentHtml({
    templateName: doc.template_name,
    docNumber: doc.doc_number,
    clientName: doc.client_name,
    sections: doc.sections_json,
    theme: doc.theme_json,
    business: {
      name: tenant.name,
      phone: tenant.phone,
      email: tenant.email,
      city: tenant.city,
    },
  });

  return (
    <>
      <PrintButton docName={docLabel} token={token} password={password} />
      <div dangerouslySetInnerHTML={{ __html: html }} />
    </>
  );
}

function ErrorPage({ title, message }: { title: string; message: string }) {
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
      textAlign: "center",
    }}>
      <img src="/docevo-logo.svg" alt="Docevo" width={56} height={56} style={{ marginBottom: 16 }} />
      <h1 style={{ fontSize: 24, fontWeight: 600, color: "#191C1E", marginBottom: 8 }}>{title}</h1>
      <p style={{ fontSize: 16, color: "#64748B", maxWidth: 400, margin: "0 0 32px" }}>{message}</p>
      <a href="https://docevo.app" style={{ fontSize: 14, color: "#003FD7", textDecoration: "none" }}>
        Powered by Docevo
      </a>
    </div>
  );
}
