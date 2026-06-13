// ──────────────────────────────────────────────
// DocCraft — Formatting Utilities
// ──────────────────────────────────────────────
// Pure helpers for currency, dates, and relative
// timestamps used across screens and the renderer.
// ──────────────────────────────────────────────

/**
 * Format a number as Indian Rupees with Indian digit
 * grouping, e.g. 123456 → '₹1,23,456'.
 */
export const formatINR = (n: number): string => {
  if (!Number.isFinite(n)) {
    return '₹0';
  }
  return `₹${n.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
};

const MONTHS_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

/**
 * Format an ISO date string as '24 Oct 2026'.
 * Returns the input untouched if it cannot be parsed.
 */
export const formatDate = (iso: string): string => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) {
    return iso;
  }
  return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]} ${d.getFullYear()}`;
};

/**
 * Compact relative time: 'just now', '2m ago',
 * '3h ago', '3d ago', then falls back to formatDate.
 */
export const relativeTime = (iso: string): string => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) {
    return iso;
  }

  const diffMs = Date.now() - d.getTime();
  const diffSec = Math.floor(diffMs / 1000);

  if (diffSec < 60) {
    return 'just now';
  }

  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) {
    return `${diffMin}m ago`;
  }

  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) {
    return `${diffHr}h ago`;
  }

  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) {
    return `${diffDay}d ago`;
  }

  return formatDate(iso);
};
