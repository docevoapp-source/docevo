'use client';
import { useEffect, useRef, useState } from 'react';

export function NavbarClient({ activePage }: { activePage: 'landing' | 'download' | 'about' }) {
  const headerRef = useRef<HTMLElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      if (!headerRef.current) return;
      const y = window.scrollY;
      headerRef.current.style.boxShadow = y > 8 ? '0 6px 20px -8px rgba(15,23,42,0.18)' : 'none';
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const linkStyle = (page: string) => page === activePage
    ? { color: '#003FD7', fontWeight: 700, borderBottom: '2px solid #003FD7', paddingBottom: 2 }
    : {};

  return (
    <header ref={headerRef} style={{ position: 'sticky', top: 0, zIndex: 50, background: '#FFFFFF', borderBottom: '1px solid #E2E8F0', transition: 'box-shadow 0.2s ease' }}>
      <div className="dv-pad-x" style={{ maxWidth: 1200, margin: '0 auto', padding: '0 32px', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24 }}>
        <a href="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
          <div style={{ width: 34, height: 34, borderRadius: 10, background: '#003FD7', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 18 }}>D</div>
          <span style={{ fontSize: 20, fontWeight: 700, color: '#003FD7', letterSpacing: '-0.02em' }}>Docevo</span>
        </a>
        <nav className="dv-nav-links" style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
          <a href="/#features" className="dv-nav-link" style={{ color: '#64748B', fontSize: 15, fontWeight: 500, textDecoration: 'none', ...linkStyle('landing') }}>Features</a>
          <a href="/download" className="dv-nav-link" style={{ color: '#64748B', fontSize: 15, fontWeight: 500, textDecoration: 'none', ...linkStyle('download') }}>Download</a>
          <a href="/about" className="dv-nav-link" style={{ color: '#64748B', fontSize: 15, fontWeight: 500, textDecoration: 'none', ...linkStyle('about') }}>About</a>
        </nav>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <a className="dv-nav-cta dv-nav-cta-btn" href="/download" style={{ display: 'inline-flex', alignItems: 'center', height: 40, padding: '0 18px', background: '#003FD7', color: '#fff', fontSize: 15, fontWeight: 600, borderRadius: 12, textDecoration: 'none' }}>Download App</a>
          <button className="dv-burger" onClick={() => setMenuOpen(o => !o)} aria-label="Menu" style={{ display: 'none', alignItems: 'center', justifyContent: 'center', width: 42, height: 42, borderRadius: 10, background: '#F8F9FB', border: '1px solid #E2E8F0', color: '#191C1E', cursor: 'pointer' }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
          </button>
        </div>
      </div>
      {menuOpen && (
        <div className="dv-mobile-menu" style={{ flexDirection: 'column', gap: 4, padding: '8px 20px 16px', background: '#fff' }}>
          <a href="/#features" onClick={() => setMenuOpen(false)} className="dv-mobile-link" style={{ padding: '12px 8px', fontSize: 16, fontWeight: activePage === 'landing' ? 700 : 600, color: activePage === 'landing' ? '#003FD7' : '#191C1E', textDecoration: 'none', borderRadius: 8, display: 'block' }}>Features</a>
          <a href="/download" onClick={() => setMenuOpen(false)} className="dv-mobile-link" style={{ padding: '12px 8px', fontSize: 16, fontWeight: activePage === 'download' ? 700 : 600, color: activePage === 'download' ? '#003FD7' : '#191C1E', textDecoration: 'none', borderRadius: 8, display: 'block' }}>Download</a>
          <a href="/about" onClick={() => setMenuOpen(false)} className="dv-mobile-link" style={{ padding: '12px 8px', fontSize: 16, fontWeight: activePage === 'about' ? 700 : 600, color: activePage === 'about' ? '#003FD7' : '#191C1E', textDecoration: 'none', borderRadius: 8, display: 'block' }}>About</a>
          <a href="/download" onClick={() => setMenuOpen(false)} style={{ marginTop: 6, display: 'flex', justifyContent: 'center', padding: 13, fontSize: 16, fontWeight: 700, color: '#fff', background: '#003FD7', borderRadius: 12, textDecoration: 'none' }}>Download App</a>
        </div>
      )}
    </header>
  );
}
