import { NextRequest, NextResponse } from "next/server";
import puppeteer from "puppeteer-core";
import { fetchShareData } from "@/lib/share";
import { renderDocumentHtml } from "@/lib/renderer";

// Vercel serverless functions need an explicit max duration for PDF generation.
export const maxDuration = 60;

const CHROMIUM_URL =
  "https://github.com/Sparticuz/chromium/releases/download/v131.0.0/chromium-v131.0.0-pack.tar";

async function getBrowser() {
  if (process.env.VERCEL) {
    const chromium = (await import("@sparticuz/chromium-min")).default;
    return puppeteer.launch({
      args: chromium.args,
      executablePath: await chromium.executablePath(CHROMIUM_URL),
      headless: true,
    });
  }

  // Local dev: try common Chrome paths on Linux/Mac/Windows.
  const localPaths = [
    "/usr/bin/google-chrome",
    "/usr/bin/chromium-browser",
    "/usr/bin/chromium",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  ];

  const { existsSync } = await import("fs");
  const executablePath = localPaths.find((p) => existsSync(p)) ?? "";

  return puppeteer.launch({
    headless: true,
    executablePath,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;
  const password = request.nextUrl.searchParams.get("p") ?? undefined;

  const result = await fetchShareData(token, password);

  if (result.status !== "ok") {
    return NextResponse.json({ error: result.status }, { status: 400 });
  }

  const { document: doc, tenant } = result;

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

  const browser = await getBrowser();

  try {
    const page = await browser.newPage();

    await page.emulateMediaType("screen");
    await page.setViewport({ width: 850, height: 1200, deviceScaleFactor: 2 });
    await page.setContent(html, { waitUntil: "load" });

    await page.addStyleTag({
      content: `
        @page{size:auto;margin:0;}
        html,body{background:#ffffff!important;margin:0!important;padding:0!important;}
        .page-wrapper{margin:0 auto!important;box-shadow:none!important;border-radius:0!important;}
        .powered-by{display:none!important;}
      `,
    });

    await page.evaluate(async () => {
      await (document as unknown as { fonts: { ready: Promise<unknown> } }).fonts.ready;
    });
    await new Promise((r) => setTimeout(r, 300));

    const dims = await page.evaluate(() => {
      const el = document.querySelector(".page-wrapper") as HTMLElement | null;
      if (!el) return { width: 800, height: 1130 };
      const rect = el.getBoundingClientRect();
      return { width: Math.ceil(rect.width), height: Math.ceil(rect.height) };
    });

    const pdfUint8 = await page.pdf({
      width: `${dims.width}px`,
      height: `${dims.height}px`,
      printBackground: true,
      pageRanges: "1",
      margin: { top: "0", right: "0", bottom: "0", left: "0" },
    });

    const fileName = [doc.template_name, doc.doc_number]
      .filter(Boolean)
      .join(" - ");

    return new NextResponse(Buffer.from(pdfUint8), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${encodeURIComponent(fileName || "document")}.pdf"`,
      },
    });
  } finally {
    await browser.close();
  }
}
