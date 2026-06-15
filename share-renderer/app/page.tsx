import { NavbarClient } from '@/components/NavbarClient';
import { getLatestAndroidBuild, formatFileSize, formatBuiltAt } from '@/lib/builds';

export const dynamic = 'force-dynamic';

export default async function LandingPage() {
  const build = await getLatestAndroidBuild();
  const version = build?.version ?? '0.3.2';
  const fileSize = build ? formatFileSize(build.file_size) : '32 MB';
  const updatedLabel = build ? `Updated ${formatBuiltAt(build.built_at)}` : 'Updated today';
  const androidUrl = build?.download_url ?? '/download';

  return (
    <div style={{ fontFamily: "var(--font-pjs), 'Plus Jakarta Sans', system-ui, sans-serif", background: '#F8F9FB', color: '#434655', minHeight: '100vh', WebkitFontSmoothing: 'antialiased' }}>

      <NavbarClient activePage="landing" />

      {/* HERO */}
      <section style={{ position: 'relative', overflow: 'hidden' }}>
        <div className="dv-section" style={{ maxWidth: 1200, margin: '0 auto', padding: '80px 32px', display: 'flex', alignItems: 'center', gap: 56, flexWrap: 'wrap' }}>

          <div style={{ flex: '1.45 1 420px', minWidth: 320 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, height: 30, padding: '0 14px', background: '#EEF2FF', color: '#003FD7', fontSize: 13, fontWeight: 600, borderRadius: 99 }}>
              <span style={{ width: 7, height: 7, borderRadius: 99, background: '#22C55E', display: 'inline-block' }}></span>
              Free for Android
            </span>
            <h1 className="dv-h1" style={{ margin: '20px 0 0', fontSize: 52, lineHeight: 1.08, fontWeight: 800, color: '#191C1E', letterSpacing: '-0.03em' }}>Create professional documents in minutes</h1>
            <p className="dv-hero-p" style={{ margin: '22px 0 0', fontSize: 18, lineHeight: 1.6, color: '#64748B', maxWidth: 520 }}>Invoices, quotes, and contracts — right from your phone. Built for photographers, caterers, and service businesses across India.</p>

            <div className="dv-cta-row" style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginTop: 32 }}>
              <a href={androidUrl} className="dv-btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, height: 54, padding: '0 26px', background: '#003FD7', color: '#fff', fontSize: 16, fontWeight: 700, borderRadius: 12, textDecoration: 'none', boxShadow: '0 8px 20px rgba(0,63,215,0.22)' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="2" width="14" height="20" rx="3"/><line x1="11" y1="18" x2="13" y2="18"/></svg>
                Download for Android
              </a>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10, height: 54, padding: '0 24px', background: '#FFFFFF', color: '#94A3B8', fontSize: 16, fontWeight: 600, border: '1px solid #E2E8F0', borderRadius: 12, cursor: 'not-allowed' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></svg>
                iOS — Coming Soon
              </span>
            </div>

            <p style={{ margin: '22px 0 0', fontSize: 13.5, color: '#94A3B8', fontWeight: 500 }}>Free download &nbsp;·&nbsp; No account needed to start &nbsp;·&nbsp; Works offline</p>
          </div>

          {/* PHONE MOCKUP */}
          <div className="dv-hero-phone" style={{ flex: '1 1 340px', minWidth: 300, display: 'flex', justifyContent: 'center', position: 'relative' }}>
            <div style={{ position: 'absolute', width: 380, height: 380, borderRadius: 99, background: 'radial-gradient(circle, rgba(47,90,243,0.16), rgba(47,90,243,0) 68%)', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', zIndex: 0 }}></div>

            <div style={{ position: 'relative', zIndex: 1, width: 290, background: '#0F1115', borderRadius: 42, padding: 11, boxShadow: '0 30px 60px -18px rgba(15,23,42,0.45)' }}>
              <div style={{ background: '#FFFFFF', borderRadius: 32, overflow: 'hidden', position: 'relative' }}>
                {/* notch */}
                <div style={{ position: 'absolute', top: 9, left: '50%', transform: 'translateX(-50%)', width: 96, height: 22, background: '#0F1115', borderRadius: 99, zIndex: 2 }}></div>

                {/* invoice document */}
                <div style={{ padding: '34px 18px 20px' }}>
                  <div style={{ background: '#003FD7', borderRadius: 12, padding: '14px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 22, height: 22, borderRadius: 6, background: 'rgba(255,255,255,0.18)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 12 }}>D</div>
                      <span style={{ color: '#fff', fontWeight: 700, fontSize: 13 }}>Docevo</span>
                    </div>
                    <span style={{ color: 'rgba(255,255,255,0.85)', fontSize: 10, fontWeight: 700, letterSpacing: '0.14em' }}>INVOICE</span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 16 }}>
                    <div>
                      <div style={{ fontSize: 8, color: '#94A3B8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Billed to</div>
                      <div style={{ fontSize: 11, color: '#191C1E', fontWeight: 700, marginTop: 3 }}>Anika Sharma</div>
                      <div style={{ fontSize: 9, color: '#64748B', marginTop: 1 }}>Wedding · Jaipur</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: 8, color: '#94A3B8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Invoice no.</div>
                      <div style={{ fontSize: 11, color: '#003FD7', fontWeight: 700, marginTop: 3 }}>INV-2026-001</div>
                      <div style={{ fontSize: 9, color: '#64748B', marginTop: 1 }}>15 Jun 2026</div>
                    </div>
                  </div>

                  <div style={{ marginTop: 16, borderTop: '1px solid #E2E8F0' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 0', borderBottom: '1px solid #F1F5F9' }}>
                      <span style={{ fontSize: 10, color: '#434655' }}>Wedding photography</span>
                      <span style={{ fontSize: 10, color: '#191C1E', fontWeight: 600 }}>₹45,000</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 0', borderBottom: '1px solid #F1F5F9' }}>
                      <span style={{ fontSize: 10, color: '#434655' }}>Pre-wedding shoot</span>
                      <span style={{ fontSize: 10, color: '#191C1E', fontWeight: 600 }}>₹18,000</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 0' }}>
                      <span style={{ fontSize: 10, color: '#434655' }}>Album &amp; prints</span>
                      <span style={{ fontSize: 10, color: '#191C1E', fontWeight: 600 }}>₹12,000</span>
                    </div>
                  </div>

                  <div style={{ marginTop: 6, background: '#EEF2FF', borderRadius: 10, padding: '11px 13px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 10, color: '#003FD7', fontWeight: 700 }}>Total due</span>
                    <span style={{ fontSize: 15, color: '#003FD7', fontWeight: 800 }}>₹75,000</span>
                  </div>

                  <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 8, fontWeight: 700, color: '#22C55E', background: '#ECFDF5', padding: '3px 7px', borderRadius: 99 }}>● PAID</span>
                    <span style={{ fontSize: 8, color: '#94A3B8' }}>via UPI · 15 Jun</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* SOCIAL PROOF BAR */}
      <section style={{ background: '#FFFFFF', borderTop: '1px solid #E2E8F0', borderBottom: '1px solid #E2E8F0' }}>
        <div className="dv-pad-x" style={{ maxWidth: 1200, margin: '0 auto', padding: '28px 32px', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 16 }}>
          <div style={{ flex: '1 1 240px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
            <div style={{ width: 40, height: 40, borderRadius: 11, background: '#EEF2FF', color: '#003FD7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 21h18"/><path d="M5 21V7l8-4v18"/><path d="M19 21V11l-6-4"/><line x1="9" y1="9" x2="9" y2="9"/><line x1="9" y1="13" x2="9" y2="13"/></svg>
            </div>
            <div>
              <div style={{ fontSize: 19, fontWeight: 800, color: '#191C1E', lineHeight: 1 }}>500+</div>
              <div style={{ fontSize: 13, color: '#64748B', marginTop: 3 }}>businesses</div>
            </div>
          </div>
          <div className="dv-social-item" style={{ flex: '1 1 240px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, borderLeft: '1px solid #E2E8F0' }}>
            <div style={{ width: 40, height: 40, borderRadius: 11, background: '#EEF2FF', color: '#003FD7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></svg>
            </div>
            <div>
              <div style={{ fontSize: 19, fontWeight: 800, color: '#191C1E', lineHeight: 1 }}>10,000+</div>
              <div style={{ fontSize: 13, color: '#64748B', marginTop: 3 }}>documents created</div>
            </div>
          </div>
          <div className="dv-social-item" style={{ flex: '1 1 240px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, borderLeft: '1px solid #E2E8F0' }}>
            <div style={{ width: 40, height: 40, borderRadius: 11, background: '#EEF2FF', color: '#003FD7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m2 2 20 20"/><path d="M8.5 16.5a5 5 0 0 1 7 0"/><path d="M2 8.82a15 15 0 0 1 4.17-2.65"/><path d="M10.66 5c4.01-.36 8.14.9 11.34 3.76"/><path d="M16.85 11.25a10 10 0 0 1 2.22 1.68"/><path d="M5 13a10 10 0 0 1 5.24-2.76"/><line x1="12" y1="20" x2="12" y2="20"/></svg>
            </div>
            <div>
              <div style={{ fontSize: 19, fontWeight: 800, color: '#191C1E', lineHeight: 1 }}>Offline</div>
              <div style={{ fontSize: 13, color: '#64748B', marginTop: 3 }}>works anywhere</div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="dv-section" style={{ maxWidth: 1200, margin: '0 auto', padding: '80px 32px' }}>
        <div style={{ textAlign: 'center', maxWidth: 640, margin: '0 auto' }}>
          <h2 className="dv-h2" style={{ margin: 0, fontSize: 34, fontWeight: 800, color: '#191C1E', letterSpacing: '-0.02em' }}>Everything you need to run your business</h2>
          <p style={{ margin: '14px 0 0', fontSize: 17, color: '#64748B' }}>From the first quote to the final invoice — all in your pocket.</p>
        </div>

        <div className="dv-features" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20, marginTop: 48 }}>

          <div className="dv-feature-card" style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 14, padding: 26 }}>
            <div style={{ width: 46, height: 46, borderRadius: 12, background: '#EEF2FF', color: '#003FD7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></svg>
            </div>
            <h3 style={{ margin: '18px 0 0', fontSize: 18, fontWeight: 700, color: '#191C1E' }}>Professional templates</h3>
            <p style={{ margin: '8px 0 0', fontSize: 15, lineHeight: 1.55, color: '#64748B' }}>Photography, catering, events &amp; more — ready to use out of the box.</p>
          </div>

          <div className="dv-feature-card" style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 14, padding: 26 }}>
            <div style={{ width: 46, height: 46, borderRadius: 12, background: '#EEF2FF', color: '#003FD7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M13 2 3 14h9l-1 8 10-12h-9z"/></svg>
            </div>
            <h3 style={{ margin: '18px 0 0', fontSize: 18, fontWeight: 700, color: '#191C1E' }}>Quick creation</h3>
            <p style={{ margin: '8px 0 0', fontSize: 15, lineHeight: 1.55, color: '#64748B' }}>Fill in client details and generate a polished document in seconds.</p>
          </div>

          <div className="dv-feature-card" style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 14, padding: 26 }}>
            <div style={{ width: 46, height: 46, borderRadius: 12, background: '#EEF2FF', color: '#003FD7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.5-3.5L9 20"/></svg>
            </div>
            <h3 style={{ margin: '18px 0 0', fontSize: 18, fontWeight: 700, color: '#191C1E' }}>Custom branding</h3>
            <p style={{ margin: '8px 0 0', fontSize: 15, lineHeight: 1.55, color: '#64748B' }}>Your logo and colours on every document you send out.</p>
          </div>

          <div className="dv-feature-card" style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 14, padding: 26 }}>
            <div style={{ width: 46, height: 46, borderRadius: 12, background: '#EEF2FF', color: '#003FD7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m2 2 20 20"/><path d="M8.5 16.5a5 5 0 0 1 7 0"/><path d="M2 8.82a15 15 0 0 1 4.17-2.65"/><path d="M10.66 5c4.01-.36 8.14.9 11.34 3.76"/><path d="M16.85 11.25a10 10 0 0 1 2.22 1.68"/><path d="M5 13a10 10 0 0 1 5.24-2.76"/><line x1="12" y1="20" x2="12" y2="20"/></svg>
            </div>
            <h3 style={{ margin: '18px 0 0', fontSize: 18, fontWeight: 700, color: '#191C1E' }}>Offline first</h3>
            <p style={{ margin: '8px 0 0', fontSize: 15, lineHeight: 1.55, color: '#64748B' }}>Works without internet and syncs automatically when you reconnect.</p>
          </div>

          <div className="dv-feature-card" style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 14, padding: 26 }}>
            <div style={{ width: 46, height: 46, borderRadius: 12, background: '#EEF2FF', color: '#003FD7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></svg>
            </div>
            <h3 style={{ margin: '18px 0 0', fontSize: 18, fontWeight: 700, color: '#191C1E' }}>PDF export &amp; share</h3>
            <p style={{ margin: '8px 0 0', fontSize: 15, lineHeight: 1.55, color: '#64748B' }}>Send via WhatsApp, email, or download instantly as a clean PDF.</p>
          </div>

          <div className="dv-feature-card" style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 14, padding: 26 }}>
            <div style={{ width: 46, height: 46, borderRadius: 12, background: '#EEF2FF', color: '#003FD7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="4" y1="9" x2="20" y2="9"/><line x1="4" y1="15" x2="20" y2="15"/><line x1="10" y1="3" x2="8" y2="21"/><line x1="16" y1="3" x2="14" y2="21"/></svg>
            </div>
            <h3 style={{ margin: '18px 0 0', fontSize: 18, fontWeight: 700, color: '#191C1E' }}>Smart numbering</h3>
            <p style={{ margin: '8px 0 0', fontSize: 15, lineHeight: 1.55, color: '#64748B' }}>Auto-numbered INV-2026-001, QUO-2026-042 — never a duplicate.</p>
          </div>

        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" style={{ background: '#FFFFFF', borderTop: '1px solid #E2E8F0', borderBottom: '1px solid #E2E8F0' }}>
        <div className="dv-section" style={{ maxWidth: 1200, margin: '0 auto', padding: '80px 32px' }}>
          <div style={{ textAlign: 'center', maxWidth: 640, margin: '0 auto' }}>
            <h2 className="dv-h2" style={{ margin: 0, fontSize: 34, fontWeight: 800, color: '#191C1E', letterSpacing: '-0.02em' }}>Start creating in 3 steps</h2>
            <p style={{ margin: '14px 0 0', fontSize: 17, color: '#64748B' }}>No training, no setup. Your first document is minutes away.</p>
          </div>

          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'center', gap: 8, marginTop: 52, flexWrap: 'wrap' }}>

            <div style={{ flex: '1 1 240px', maxWidth: 300, textAlign: 'center' }}>
              <div style={{ width: 60, height: 60, margin: '0 auto', borderRadius: 99, background: '#003FD7', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 800, boxShadow: '0 10px 24px -8px rgba(0,63,215,0.45)' }}>1</div>
              <h3 style={{ margin: '20px 0 0', fontSize: 19, fontWeight: 700, color: '#191C1E' }}>Pick a template</h3>
              <p style={{ margin: '8px 0 0', fontSize: 15, lineHeight: 1.55, color: '#64748B' }}>Choose an invoice, quote, or contract built for your trade.</p>
            </div>

            <div className="dv-arrow" style={{ flex: '0 0 auto', alignSelf: 'flex-start', paddingTop: 24, color: '#CBD5E1' }}>
              <svg width="40" height="24" viewBox="0 0 40 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="2" y1="12" x2="34" y2="12"/><polyline points="27 5 34 12 27 19"/></svg>
            </div>

            <div style={{ flex: '1 1 240px', maxWidth: 300, textAlign: 'center' }}>
              <div style={{ width: 60, height: 60, margin: '0 auto', borderRadius: 99, background: '#003FD7', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 800, boxShadow: '0 10px 24px -8px rgba(0,63,215,0.45)' }}>2</div>
              <h3 style={{ margin: '20px 0 0', fontSize: 19, fontWeight: 700, color: '#191C1E' }}>Fill client details</h3>
              <p style={{ margin: '8px 0 0', fontSize: 15, lineHeight: 1.55, color: '#64748B' }}>Add the client, line items, and amounts. Totals calculate themselves.</p>
            </div>

            <div className="dv-arrow" style={{ flex: '0 0 auto', alignSelf: 'flex-start', paddingTop: 24, color: '#CBD5E1' }}>
              <svg width="40" height="24" viewBox="0 0 40 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="2" y1="12" x2="34" y2="12"/><polyline points="27 5 34 12 27 19"/></svg>
            </div>

            <div style={{ flex: '1 1 240px', maxWidth: 300, textAlign: 'center' }}>
              <div style={{ width: 60, height: 60, margin: '0 auto', borderRadius: 99, background: '#003FD7', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 800, boxShadow: '0 10px 24px -8px rgba(0,63,215,0.45)' }}>3</div>
              <h3 style={{ margin: '20px 0 0', fontSize: 19, fontWeight: 700, color: '#191C1E' }}>Share with client</h3>
              <p style={{ margin: '8px 0 0', fontSize: 15, lineHeight: 1.55, color: '#64748B' }}>Export a PDF and send it over WhatsApp or email in one tap.</p>
            </div>

          </div>
        </div>
      </section>

      {/* DOWNLOAD CTA */}
      <section id="download" style={{ background: '#003FD7', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', width: 520, height: 520, borderRadius: 99, background: 'radial-gradient(circle, rgba(47,90,243,0.55), rgba(47,90,243,0) 70%)', top: -180, right: -120 }}></div>
        <div className="dv-section" style={{ maxWidth: 1200, margin: '0 auto', padding: '80px 32px', textAlign: 'center', position: 'relative', zIndex: 1 }}>
          <h2 className="dv-h2" style={{ margin: 0, fontSize: 38, fontWeight: 800, color: '#fff', letterSpacing: '-0.02em' }}>Ready to save hours every week?</h2>
          <p style={{ margin: '16px auto 0', fontSize: 18, color: 'rgba(255,255,255,0.85)', maxWidth: 520 }}>Download Docevo free for Android. iOS coming soon.</p>
          <a href={androidUrl} className="dv-btn-white" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, height: 54, padding: '0 28px', marginTop: 32, background: '#FFFFFF', color: '#003FD7', fontSize: 16, fontWeight: 700, borderRadius: 12, textDecoration: 'none', boxShadow: '0 12px 30px -8px rgba(0,0,0,0.3)' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v12"/><polyline points="7 10 12 15 17 10"/><line x1="5" y1="21" x2="19" y2="21"/></svg>
            Download for Android
          </a>
          <p style={{ margin: '18px 0 0', fontSize: 13.5, color: 'rgba(255,255,255,0.7)', fontWeight: 500 }}>Latest: v{version} &nbsp;·&nbsp; {fileSize} &nbsp;·&nbsp; {updatedLabel}</p>
        </div>
      </section>

      {/* FOOTER */}
      <footer id="footer" style={{ background: '#F8F9FB' }}>
        <div className="dv-pad-x" style={{ maxWidth: 1200, margin: '0 auto', padding: '64px 32px 0' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 40, justifyContent: 'space-between' }}>

            <div style={{ flex: '1 1 260px', maxWidth: 320 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 34, height: 34, borderRadius: 10, background: '#003FD7', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 18 }}>D</div>
                <span style={{ fontSize: 20, fontWeight: 700, color: '#003FD7', letterSpacing: '-0.02em' }}>Docevo</span>
              </div>
              <p style={{ margin: '16px 0 0', fontSize: 15, lineHeight: 1.55, color: '#64748B', maxWidth: 280 }}>Professional documents in minutes — built for India&apos;s service businesses.</p>
            </div>

            <div style={{ flex: '0 1 auto' }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#191C1E', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Product</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 11, marginTop: 16 }}>
                <a href="/#features" className="dv-footer-link" style={{ fontSize: 15, color: '#64748B', textDecoration: 'none' }}>Features</a>
                <a href="/#how" className="dv-footer-link" style={{ fontSize: 15, color: '#64748B', textDecoration: 'none' }}>How it works</a>
                <a href="/download" className="dv-footer-link" style={{ fontSize: 15, color: '#64748B', textDecoration: 'none' }}>Download</a>
              </div>
            </div>

            <div style={{ flex: '0 1 auto' }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#191C1E', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Company</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 11, marginTop: 16 }}>
                <a href="/about" className="dv-footer-link" style={{ fontSize: 15, color: '#64748B', textDecoration: 'none' }}>About</a>
                <a href="#" className="dv-footer-link" style={{ fontSize: 15, color: '#64748B', textDecoration: 'none' }}>Privacy Policy</a>
                <a href="#" className="dv-footer-link" style={{ fontSize: 15, color: '#64748B', textDecoration: 'none' }}>Terms of Service</a>
              </div>
            </div>

            <div style={{ flex: '0 1 auto' }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#191C1E', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Contact</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 11, marginTop: 16 }}>
                <a href="mailto:hello@docevo.app" className="dv-footer-link" style={{ fontSize: 15, color: '#64748B', textDecoration: 'none' }}>hello@docevo.app</a>
                <a href="#" className="dv-footer-link" style={{ fontSize: 15, color: '#64748B', textDecoration: 'none' }}>WhatsApp support</a>
                <a href="#" className="dv-footer-link" style={{ fontSize: 15, color: '#64748B', textDecoration: 'none' }}>Contact us</a>
              </div>
            </div>

          </div>

          <div style={{ marginTop: 48, borderTop: '1px solid #E2E8F0', padding: '22px 0 28px', display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 13.5, color: '#94A3B8' }}>© 2026 Docevo. Made in India 🇮🇳 for service businesses.</span>
            <div style={{ display: 'flex', gap: 22 }}>
              <a href="#" className="dv-footer-link" style={{ fontSize: 13.5, color: '#94A3B8', textDecoration: 'none' }}>Privacy</a>
              <a href="#" className="dv-footer-link" style={{ fontSize: 13.5, color: '#94A3B8', textDecoration: 'none' }}>Terms</a>
              <a href="#" className="dv-footer-link" style={{ fontSize: 13.5, color: '#94A3B8', textDecoration: 'none' }}>Contact</a>
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
}
