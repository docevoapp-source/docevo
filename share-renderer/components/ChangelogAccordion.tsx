'use client';
import { useState } from 'react';

interface Section { title: string; color: string; items: string[]; }

export function ChangelogAccordion({ sections, version, fileName, branch, commitSha }: {
  sections: Section[];
  version: string;
  fileName: string;
  branch: string | null;
  commitSha: string | null;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(o => !o)} className="dv-changelog-btn" style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'none', border: 'none', padding: 0, cursor: 'pointer', fontFamily: 'inherit' }}>
        <span style={{ fontSize: 15, fontWeight: 700, color: '#191C1E' }}>What&apos;s new in v{version}</span>
        <span style={{ display: 'inline-flex', color: '#64748B', transition: 'transform 0.2s ease', transform: open ? 'rotate(180deg)' : 'rotate(0deg)' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
        </span>
      </button>
      {open && (
        <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
          {sections.map(s => (
            <div key={s.title}>
              <div style={{ fontSize: 12, fontWeight: 700, color: s.color, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{s.title}</div>
              <ul style={{ margin: '8px 0 0', paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 5 }}>
                {s.items.map((item, i) => (
                  <li key={i} style={{ fontSize: 14, lineHeight: 1.5, color: '#434655' }}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
          <div style={{ fontSize: 12, color: '#94A3B8', paddingTop: 4, borderTop: '1px solid #F1F5F9' }}>
            {fileName}{branch ? ` · ${branch}` : ''}{commitSha ? ` · ${commitSha}` : ''}
          </div>
        </div>
      )}
    </>
  );
}
