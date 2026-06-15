import { NavbarClient } from '@/components/NavbarClient';

export default function AboutPage() {
  return (
    <div style={{ fontFamily: "var(--font-pjs), 'Plus Jakarta Sans', system-ui, sans-serif", background: '#F8F9FB', color: '#434655', minHeight: '100vh', WebkitFontSmoothing: 'antialiased' }}>

      <NavbarClient activePage="about" />

      {/* HERO */}
      <section className="dv-section" style={{ maxWidth: 800, margin: '0 auto', padding: '80px 32px 0', textAlign: 'center' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', height: 30, padding: '0 14px', background: '#EEF2FF', color: '#003FD7', fontSize: 13, fontWeight: 600, borderRadius: 99 }}>Our story</span>
        <h1 className="dv-h1" style={{ margin: '20px 0 0', fontSize: 46, lineHeight: 1.1, fontWeight: 800, color: '#191C1E', letterSpacing: '-0.03em' }}>Paperwork shouldn&apos;t slow down small businesses</h1>
        <p style={{ margin: '20px auto 0', fontSize: 18, lineHeight: 1.6, color: '#64748B', maxWidth: 600 }}>Docevo started with a simple frustration: India&apos;s photographers, caterers, and event teams do brilliant work, then lose hours wrestling with invoices and quotes in spreadsheets and chat apps. We thought that deserved better.</p>
      </section>

      {/* STATS */}
      <section className="dv-section" style={{ maxWidth: 1000, margin: '0 auto', padding: '56px 32px 0' }}>
        <div className="dv-stats" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
          <div style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 14, padding: 24, textAlign: 'center' }}>
            <div style={{ fontSize: 30, fontWeight: 800, color: '#003FD7', lineHeight: 1 }}>500+</div>
            <div style={{ marginTop: 8, fontSize: 14, color: '#64748B' }}>businesses onboard</div>
          </div>
          <div style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 14, padding: 24, textAlign: 'center' }}>
            <div style={{ fontSize: 30, fontWeight: 800, color: '#003FD7', lineHeight: 1 }}>10k+</div>
            <div style={{ marginTop: 8, fontSize: 14, color: '#64748B' }}>documents created</div>
          </div>
          <div style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 14, padding: 24, textAlign: 'center' }}>
            <div style={{ fontSize: 30, fontWeight: 800, color: '#003FD7', lineHeight: 1 }}>12</div>
            <div style={{ marginTop: 8, fontSize: 14, color: '#64748B' }}>states &amp; counting</div>
          </div>
          <div style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 14, padding: 24, textAlign: 'center' }}>
            <div style={{ fontSize: 30, fontWeight: 800, color: '#003FD7', lineHeight: 1 }}>100%</div>
            <div style={{ marginTop: 8, fontSize: 14, color: '#64748B' }}>free to start</div>
          </div>
        </div>
      </section>

      {/* STORY / MISSION */}
      <section className="dv-section" style={{ maxWidth: 1000, margin: '0 auto', padding: '72px 32px 0' }}>
        <div className="dv-story" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48, alignItems: 'center' }}>
          <div>
            <h2 className="dv-h2" style={{ margin: 0, fontSize: 30, fontWeight: 800, color: '#191C1E', letterSpacing: '-0.02em' }}>Built for the way India&apos;s service businesses actually work</h2>
            <p style={{ margin: '18px 0 0', fontSize: 16, lineHeight: 1.65, color: '#64748B' }}>Most billing tools are designed for offices with steady wi-fi and a desktop. Our users run their business from a phone, often on the move, sometimes with no signal at all — at a wedding venue, a banquet hall, or a client&apos;s home.</p>
            <p style={{ margin: '14px 0 0', fontSize: 16, lineHeight: 1.65, color: '#64748B' }}>So we built Docevo offline-first, in your pocket, in plain language. Pick a template, fill in the details, and send a clean PDF over WhatsApp before you&apos;ve left the venue.</p>
          </div>
          {/* illustration placeholder */}
          <div style={{ background: 'repeating-linear-gradient(45deg, #EEF2FF, #EEF2FF 12px, #F8F9FB 12px, #F8F9FB 24px)', border: '1px solid #E2E8F0', borderRadius: 16, aspectRatio: '4 / 3', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ fontFamily: "'SF Mono', ui-monospace, Menlo, monospace", fontSize: 12, color: '#64748B', background: '#fff', padding: '6px 12px', borderRadius: 8, border: '1px solid #E2E8F0' }}>team / product photo</span>
          </div>
        </div>
      </section>

      {/* VALUES */}
      <section className="dv-section" style={{ maxWidth: 1000, margin: '0 auto', padding: '72px 32px 0' }}>
        <div style={{ textAlign: 'center', maxWidth: 600, margin: '0 auto' }}>
          <h2 className="dv-h2" style={{ margin: 0, fontSize: 30, fontWeight: 800, color: '#191C1E', letterSpacing: '-0.02em' }}>What we believe</h2>
        </div>
        <div className="dv-values" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20, marginTop: 40 }}>
          <div style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 14, padding: 26 }}>
            <div style={{ width: 46, height: 46, borderRadius: 12, background: '#EEF2FF', color: '#003FD7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            </div>
            <h3 style={{ margin: '18px 0 0', fontSize: 18, fontWeight: 700, color: '#191C1E' }}>Respect their time</h3>
            <p style={{ margin: '8px 0 0', fontSize: 15, lineHeight: 1.55, color: '#64748B' }}>Every screen earns its place. If a step doesn&apos;t help close the job, it doesn&apos;t ship.</p>
          </div>
          <div style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 14, padding: 26 }}>
            <div style={{ width: 46, height: 46, borderRadius: 12, background: '#EEF2FF', color: '#003FD7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2 4 5v6c0 5 3.4 8.5 8 10 4.6-1.5 8-5 8-10V5z"/></svg>
            </div>
            <h3 style={{ margin: '18px 0 0', fontSize: 18, fontWeight: 700, color: '#191C1E' }}>Their data is theirs</h3>
            <p style={{ margin: '8px 0 0', fontSize: 15, lineHeight: 1.55, color: '#64748B' }}>Documents live on the device first. We never sell data and never lock you in.</p>
          </div>
          <div style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 14, padding: 26 }}>
            <div style={{ width: 46, height: 46, borderRadius: 12, background: '#EEF2FF', color: '#003FD7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v18h18"/><path d="m7 14 4-4 3 3 5-6"/></svg>
            </div>
            <h3 style={{ margin: '18px 0 0', fontSize: 18, fontWeight: 700, color: '#191C1E' }}>Look professional</h3>
            <p style={{ margin: '8px 0 0', fontSize: 15, lineHeight: 1.55, color: '#64748B' }}>A polished document wins trust and gets you paid faster. That&apos;s the whole point.</p>
          </div>
        </div>
      </section>

      {/* MADE IN INDIA BANNER */}
      <section className="dv-section" style={{ maxWidth: 1000, margin: '0 auto', padding: '72px 32px 0' }}>
        <div className="dv-india-banner" style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 16, padding: 32, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 20, justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <div style={{ fontSize: 40, lineHeight: 1 }}>🇮🇳</div>
            <div>
              <div style={{ fontSize: 19, fontWeight: 800, color: '#191C1E' }}>Made in India</div>
              <p style={{ margin: '4px 0 0', fontSize: 15, color: '#64748B', maxWidth: 460 }}>Designed and built by a small team that knows the realities of running a service business here — UPI, GST, WhatsApp and all.</p>
            </div>
          </div>
          <a href="mailto:hello@docevo.app" className="dv-say-hello" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 46, padding: '0 20px', background: '#EEF2FF', color: '#003FD7', fontSize: 15, fontWeight: 700, borderRadius: 12, textDecoration: 'none' }}>Say hello</a>
        </div>
      </section>

      {/* CTA */}
      <section className="dv-section" style={{ maxWidth: 1000, margin: '0 auto', padding: '72px 32px 0' }}>
        <div className="dv-cta-inner" style={{ background: '#003FD7', borderRadius: 20, padding: '56px 32px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', width: 420, height: 420, borderRadius: 99, background: 'radial-gradient(circle, rgba(47,90,243,0.6), rgba(47,90,243,0) 70%)', top: -160, right: -120 }}></div>
          <div style={{ position: 'relative', zIndex: 1 }}>
            <h2 className="dv-h2" style={{ margin: 0, fontSize: 32, fontWeight: 800, color: '#fff', letterSpacing: '-0.02em' }}>Join 500+ businesses already using Docevo</h2>
            <p style={{ margin: '14px auto 0', fontSize: 17, color: 'rgba(255,255,255,0.85)', maxWidth: 460 }}>Free for Android. iOS coming soon.</p>
            <a href="/download" className="dv-btn-white" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, height: 54, padding: '0 28px', marginTop: 28, background: '#fff', color: '#003FD7', fontSize: 16, fontWeight: 700, borderRadius: 12, textDecoration: 'none', boxShadow: '0 12px 30px -8px rgba(0,0,0,0.3)' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v12"/><polyline points="7 10 12 15 17 10"/><line x1="5" y1="21" x2="19" y2="21"/></svg>
              Download Docevo
            </a>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ background: '#F8F9FB', marginTop: 64 }}>
        <div className="dv-pad-x" style={{ maxWidth: 1200, margin: '0 auto', padding: '48px 32px 0' }}>
          <div style={{ borderTop: '1px solid #E2E8F0', padding: '28px 0', display: 'flex', flexWrap: 'wrap', gap: 16, justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 13.5, color: '#94A3B8' }}>© 2026 Docevo. Made in India 🇮🇳 for service businesses.</span>
            <div style={{ display: 'flex', gap: 22 }}>
              <a href="/#features" className="dv-footer-link" style={{ fontSize: 13.5, color: '#94A3B8', textDecoration: 'none' }}>Features</a>
              <a href="/download" className="dv-footer-link" style={{ fontSize: 13.5, color: '#94A3B8', textDecoration: 'none' }}>Download</a>
              <a href="mailto:hello@docevo.app" className="dv-footer-link" style={{ fontSize: 13.5, color: '#94A3B8', textDecoration: 'none' }}>Contact</a>
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
}
