'use client';
import { useState } from 'react';

export function NotifyForm() {
  const [email, setEmail] = useState('');
  const [notified, setNotified] = useState(false);

  const handleNotify = () => {
    if (/.+@.+\..+/.test(email)) setNotified(true);
  };

  if (notified) {
    return (
      <p style={{ margin: '12px 0 0', fontSize: 13, fontWeight: 600, color: '#22C55E', display: 'flex', alignItems: 'center', gap: 6 }}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
        You&apos;re on the list — we&apos;ll email you at launch.
      </p>
    );
  }

  return (
    <>
      <div className="dv-notify-row" style={{ display: 'flex', gap: 10, marginTop: 20, flexWrap: 'wrap' }}>
        <input
          type="email"
          placeholder="you@email.com"
          value={email}
          onChange={e => setEmail(e.target.value)}
          style={{ flex: '1 1 160px', height: 48, padding: '0 14px', fontFamily: 'inherit', fontSize: 15, color: '#191C1E', background: '#F8F9FB', border: '1px solid #E2E8F0', borderRadius: 12, outline: 'none' }}
        />
        <button onClick={handleNotify} className="dv-notify-btn" style={{ height: 48, padding: '0 20px', fontFamily: 'inherit', fontSize: 15, fontWeight: 700, color: '#003FD7', background: '#fff', border: '1px solid #003FD7', borderRadius: 12, cursor: 'pointer' }}>
          Notify me
        </button>
      </div>
      <p style={{ margin: '12px 0 0', fontSize: 12.5, color: '#94A3B8' }}>No spam. Just one email when we launch.</p>
    </>
  );
}
