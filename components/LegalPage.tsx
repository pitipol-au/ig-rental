// components/LegalPage.tsx
//
// Shared frame for the public policy pages (/privacy, /terms,
// /data-deletion). Meta's App Review reads these, so they must load
// without a login and without touching the database: a policy page
// that errors because Neon is asleep is a rejected review.

import type { ReactNode } from 'react';

export const POLICY_EFFECTIVE_DATE = '14 December 2026';

export default function LegalPage({
  title,
  thaiSummary,
  children,
}: {
  title: string;
  thaiSummary: string;
  children: ReactNode;
}) {
  return (
    <main
      className="legal"
      style={{
        padding: '40px 24px',
        maxWidth: 720,
        margin: '0 auto',
        fontFamily: 'sans-serif',
        lineHeight: 1.6,
      }}
    >
      {/* Tailwind's preflight strips heading sizes, list bullets and
          link colours; put them back for these pages only. */}
      <style>{`
        .legal h1 { font-size: 1.875rem; font-weight: 700; margin-bottom: 4px; }
        .legal h2 { font-size: 1.25rem; font-weight: 600; margin: 28px 0 8px; }
        .legal p { margin: 8px 0; }
        .legal ul { list-style: disc; padding-left: 24px; margin: 8px 0; }
        .legal ol { list-style: decimal; padding-left: 24px; margin: 8px 0; }
        .legal li { margin: 4px 0; }
        .legal a { color: #2563eb; text-decoration: underline; }
      `}</style>
      <h1>{title}</h1>
      <p style={{ color: '#555' }}>Effective date: {POLICY_EFFECTIVE_DATE}</p>
      <p style={{ background: '#f4f4f5', padding: 12, borderRadius: 8 }}>
        {thaiSummary}
      </p>
      {children}
      <hr style={{ margin: '32px 0' }} />
      <p style={{ fontSize: 14, color: '#555' }}>
        <a href="/privacy">Privacy Policy</a> ·{' '}
        <a href="/terms">Terms of Service</a> ·{' '}
        <a href="/data-deletion">Data Deletion</a>
      </p>
    </main>
  );
}
