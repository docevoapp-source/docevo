import { NavbarClient } from '@/components/NavbarClient';
import { ChangelogAccordion } from '@/components/ChangelogAccordion';
import { NotifyForm } from '@/components/NotifyForm';
import { getLatestAndroidBuild, formatFileSize, formatBuiltAt, generateQrSvg, parseChangelog } from '@/lib/builds';

export const revalidate = 60;

const FALLBACK_CHANGELOG = `## Added
- Catering menu template with per-plate pricing
- UPI QR auto-attached to every invoice

## Changed
- Faster PDF export — roughly 2× quicker on older phones

## Fixed
- Logo occasionally blurred on shared documents
- Totals not refreshing after deleting a line item
`;

export default async function DownloadPage() {
  const build = await getLatestAndroidBuild();
  const version = build?.version ?? '0.3.2';
  const fileSize = build ? formatFileSize(build.file_size) : '32.4 MB';
  const builtAt = build ? formatBuiltAt(build.built_at) : 'June 15, 2026';
  const downloadUrl = '/download/android';
  const directUrl = build?.download_url ?? '/download/android';
  const fileName = build?.file_name ?? 'docevo-0.3.2-release.apk';
  const branch = build?.branch ?? null;
  const commitSha = build?.commit_sha ?? null;
  const changelogMd = build?.changelog ?? FALLBACK_CHANGELOG;
  const sections = parseChangelog(changelogMd);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://docevo.app';
  const qrSvg = generateQrSvg(`${siteUrl}/download/android`);
  const qrSrc = `data:image/svg+xml;utf8,${encodeURIComponent(qrSvg)}`;

  return (
    <div style={{ fontFamily: "var(--font-pjs), 'Plus Jakarta Sans', system-ui, sans-serif", background: '#F8F9FB', color: '#434655', minHeight: '100vh', WebkitFontSmoothing: 'antialiased' }}>

      <NavbarClient activePage="download" />

      {/* PAGE HERO */}
      <section className="dv-section" style={{ maxWidth: 1200, margin: '0 auto', padding: '64px 32px 12px', textAlign: 'center' }}>
        <a href="/" className="dv-back-link" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 14, fontWeight: 600, color: '#64748B', textDecoration: 'none' }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
          Back to home
        </a>
        <h1 className="dv-h1" style={{ margin: '22px 0 0', fontSize: 44, fontWeight: 800, color: '#191C1E', letterSpacing: '-0.03em' }}>Download Docevo</h1>
        <p style={{ margin: '14px auto 0', fontSize: 18, color: '#64748B', maxWidth: 460 }}>Free for Android. iOS coming soon.</p>
      </section>

      {/* PLATFORM CARDS */}
      <section className="dv-section" style={{ maxWidth: 920, margin: '0 auto', padding: '32px 32px 0' }}>
        <div className="dv-platforms" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, alignItems: 'start' }}>

          {/* ANDROID CARD */}
          <div id="android" style={{ background: '#fff', border: '1px solid #E2E8F0', borderTop: '4px solid #003FD7', borderRadius: 14, padding: 26, boxShadow: '0 16px 40px -24px rgba(15,23,42,0.3)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
                <div style={{ width: 42, height: 42, borderRadius: 11, background: '#ECFDF5', color: '#22C55E', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="2" width="14" height="20" rx="3"/><line x1="10" y1="18" x2="14" y2="18"/></svg>
                </div>
                <span style={{ fontSize: 20, fontWeight: 700, color: '#191C1E' }}>Android</span>
              </div>
              <span style={{ fontSize: 13, fontWeight: 700, color: '#003FD7', background: '#EEF2FF', padding: '5px 12px', borderRadius: 99 }}>v{version}</span>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px 16px', marginTop: 18, fontSize: 13, color: '#64748B' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                {builtAt}
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22" x2="12" y2="12"/></svg>
                {fileSize}
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12" y2="18"/></svg>
                Android 7.0+
              </span>
            </div>

            <a href={downloadUrl} className="dv-dl-btn" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, height: 54, marginTop: 20, background: '#003FD7', color: '#fff', fontSize: 16, fontWeight: 700, borderRadius: 12, textDecoration: 'none', boxShadow: '0 8px 20px rgba(0,63,215,0.22)' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v12"/><polyline points="7 10 12 15 17 10"/><line x1="5" y1="21" x2="19" y2="21"/></svg>
              Download APK
            </a>
            <p style={{ margin: '12px 0 0', textAlign: 'center', fontSize: 12.5, color: '#94A3B8' }}>Direct APK download from Google Drive · Free</p>

            <div style={{ height: 1, background: '#E2E8F0', margin: '22px 0' }}></div>

            {/* changelog accordion */}
            <ChangelogAccordion
              sections={sections}
              version={version}
              fileName={fileName}
              branch={branch}
              commitSha={commitSha}
            />

            <div style={{ height: 1, background: '#E2E8F0', margin: '22px 0' }}></div>

            {/* QR */}
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 13, color: '#64748B', fontWeight: 600 }}>Scan to download on your phone</div>
              <div style={{ display: 'inline-block', marginTop: 12, padding: 12, background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12 }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={qrSrc} alt="QR code to download Docevo" width={148} height={148} style={{ display: 'block', width: 148, height: 148, imageRendering: 'pixelated' }} />
              </div>
            </div>
          </div>

          {/* iOS CARD */}
          <div style={{ background: '#fff', border: '1px solid #E2E8F0', borderTop: '4px solid #E2E8F0', borderRadius: 14, padding: 26, opacity: 0.92 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
                <div style={{ width: 42, height: 42, borderRadius: 11, background: '#F1F5F9', color: '#94A3B8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M16.36 12.78c-.02-2.2 1.8-3.26 1.88-3.31-1.02-1.5-2.62-1.7-3.18-1.72-1.35-.14-2.64.8-3.33.8-.69 0-1.74-.78-2.86-.76-1.47.02-2.83.86-3.59 2.17-1.53 2.66-.39 6.6 1.1 8.76.73 1.06 1.6 2.25 2.73 2.21 1.1-.04 1.51-.71 2.84-.71 1.32 0 1.69.71 2.85.69 1.18-.02 1.92-1.08 2.64-2.14.83-1.23 1.18-2.42 1.2-2.48-.03-.01-2.3-.88-2.32-3.48zM14.2 6.02c.6-.73 1.01-1.74.9-2.75-.87.04-1.92.58-2.54 1.3-.56.65-1.05 1.68-.92 2.67.97.08 1.96-.49 2.56-1.22z"/></svg>
                </div>
                <span style={{ fontSize: 20, fontWeight: 700, color: '#64748B' }}>iOS</span>
              </div>
              <span style={{ fontSize: 13, fontWeight: 700, color: '#64748B', background: '#F1F5F9', padding: '5px 12px', borderRadius: 99 }}>Coming soon</span>
            </div>

            <p style={{ margin: '20px 0 0', fontSize: 15, lineHeight: 1.6, color: '#64748B' }}>We&apos;re working on the iOS version. Sign up to be notified the moment it launches on the App Store.</p>

            <NotifyForm />
          </div>

        </div>
      </section>

      {/* INSTALLATION GUIDE */}
      <section className="dv-section" style={{ maxWidth: 920, margin: '0 auto', padding: '56px 32px 0' }}>
        <h2 style={{ margin: 0, fontSize: 26, fontWeight: 800, color: '#191C1E', letterSpacing: '-0.02em' }}>How to install on Android</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, background: '#fff', border: '1px solid #E2E8F0', borderRadius: 14, padding: '16px 20px' }}>
            <div style={{ flex: '0 0 auto', width: 36, height: 36, borderRadius: 99, background: '#003FD7', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 800 }}>1</div>
            <div style={{ fontSize: 15, color: '#434655' }}>Tap <strong style={{ color: '#191C1E' }}>Download APK</strong> above.</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, background: '#fff', border: '1px solid #E2E8F0', borderRadius: 14, padding: '16px 20px' }}>
            <div style={{ flex: '0 0 auto', width: 36, height: 36, borderRadius: 99, background: '#003FD7', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 800 }}>2</div>
            <div style={{ fontSize: 15, color: '#434655' }}>Open the downloaded file on your phone.</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, background: '#fff', border: '1px solid #E2E8F0', borderRadius: 14, padding: '16px 20px' }}>
            <div style={{ flex: '0 0 auto', width: 36, height: 36, borderRadius: 99, background: '#003FD7', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 800 }}>3</div>
            <div style={{ fontSize: 15, color: '#434655' }}>If prompted, tap <strong style={{ color: '#191C1E' }}>Allow from this source</strong> in settings.</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, background: '#fff', border: '1px solid #E2E8F0', borderRadius: 14, padding: '16px 20px' }}>
            <div style={{ flex: '0 0 auto', width: 36, height: 36, borderRadius: 99, background: '#003FD7', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 800 }}>4</div>
            <div style={{ fontSize: 15, color: '#434655' }}>Follow the installation steps.</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, background: '#fff', border: '1px solid #E2E8F0', borderRadius: 14, padding: '16px 20px' }}>
            <div style={{ flex: '0 0 auto', width: 36, height: 36, borderRadius: 99, background: '#22C55E', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 800 }}>5</div>
            <div style={{ fontSize: 15, color: '#434655' }}>Open Docevo and start creating!</div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 14, marginTop: 20, background: '#EEF2FF', border: '1px solid #DCE5FF', borderRadius: 14, padding: '18px 20px' }}>
          <div style={{ flex: '0 0 auto', color: '#003FD7' }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="8"/></svg>
          </div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: '#003FD7' }}>Why APK?</div>
            <p style={{ margin: '5px 0 0', fontSize: 14, lineHeight: 1.55, color: '#434655' }}>Docevo isn&apos;t on Google Play yet. Direct APK install is safe — it&apos;s the same file we build and sign ourselves.</p>
          </div>
        </div>
      </section>

      {/* TRUST SIGNALS */}
      <section className="dv-section" style={{ maxWidth: 920, margin: '0 auto', padding: '56px 32px 0' }}>
        <div className="dv-trust" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
          <div style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 14, padding: 22, textAlign: 'center' }}>
            <div style={{ width: 44, height: 44, margin: '0 auto', borderRadius: 12, background: '#EEF2FF', color: '#003FD7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            </div>
            <div style={{ marginTop: 14, fontSize: 15, fontWeight: 700, color: '#191C1E' }}>Safe &amp; secure</div>
            <p style={{ margin: '5px 0 0', fontSize: 13.5, color: '#64748B' }}>APK signed with our own key.</p>
          </div>
          <div style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 14, padding: 22, textAlign: 'center' }}>
            <div style={{ width: 44, height: 44, margin: '0 auto', borderRadius: 12, background: '#EEF2FF', color: '#003FD7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.5 9a2.5 2.5 0 0 1 5 0c0 1.5-2.5 2-2.5 3.5"/><line x1="12" y1="17" x2="12" y2="17"/></svg>
            </div>
            <div style={{ marginTop: 14, fontSize: 15, fontWeight: 700, color: '#191C1E' }}>Completely free</div>
            <p style={{ margin: '5px 0 0', fontSize: 13.5, color: '#64748B' }}>No hidden charges, ever.</p>
          </div>
          <div style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 14, padding: 22, textAlign: 'center' }}>
            <div style={{ width: 44, height: 44, margin: '0 auto', borderRadius: 12, background: '#EEF2FF', color: '#003FD7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m2 2 20 20"/><path d="M8.5 16.5a5 5 0 0 1 7 0"/><path d="M2 8.82a15 15 0 0 1 4.17-2.65"/><path d="M10.66 5c4.01-.36 8.14.9 11.34 3.76"/><path d="M16.85 11.25a10 10 0 0 1 2.22 1.68"/></svg>
            </div>
            <div style={{ marginTop: 14, fontSize: 15, fontWeight: 700, color: '#191C1E' }}>Offline ready</div>
            <p style={{ margin: '5px 0 0', fontSize: 13.5, color: '#64748B' }}>Works without internet.</p>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ background: '#F8F9FB', marginTop: 64 }}>
        <div className="dv-pad-x" style={{ maxWidth: 1200, margin: '0 auto', padding: '48px 32px 0' }}>
          <div style={{ borderTop: '1px solid #E2E8F0', padding: '28px 0', display: 'flex', flexWrap: 'wrap', gap: 16, justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 13.5, color: '#94A3B8' }}>© 2026 Docevo. Made in India 🇮🇳 for service businesses.</span>
            <div style={{ display: 'flex', gap: 22 }}>
              <a href="/about" className="dv-footer-link" style={{ fontSize: 13.5, color: '#94A3B8', textDecoration: 'none' }}>About</a>
              <a href="#" className="dv-footer-link" style={{ fontSize: 13.5, color: '#94A3B8', textDecoration: 'none' }}>Privacy</a>
              <a href="#" className="dv-footer-link" style={{ fontSize: 13.5, color: '#94A3B8', textDecoration: 'none' }}>Terms</a>
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
}
