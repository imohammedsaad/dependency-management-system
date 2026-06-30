// Shared helpers used across components

/**
 * Return CSS class name for a risk level string
 */
export function riskClass(level = '') {
  switch (level.toUpperCase()) {
    case 'CRITICAL': return 'badge-critical';
    case 'HIGH':     return 'badge-high';
    case 'MEDIUM':   return 'badge-medium';
    case 'LOW':      return 'badge-low';
    default:         return 'badge-safe';
  }
}

/**
 * Return fill colour for the score progress bar
 */
export function scoreColor(score) {
  if (score >= 80) return 'var(--critical)';
  if (score >= 60) return 'var(--high)';
  if (score >= 35) return 'var(--medium)';
  if (score >= 1)  return 'var(--low)';
  return 'var(--safe)';
}

/**
 * Return CSS colour class for text colouring
 */
export function riskColorClass(level = '') {
  switch (level.toUpperCase()) {
    case 'CRITICAL': return 'color-critical';
    case 'HIGH':     return 'color-high';
    case 'MEDIUM':   return 'color-medium';
    case 'LOW':      return 'color-low';
    default:         return 'color-safe';
  }
}

/**
 * Format ISO date string → readable date
 */
export function fmtDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}
