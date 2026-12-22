/**
 * Step Timer & Duration Extraction Utilities for CookSmart Hands-Free Cook Mode.
 *
 * Parses natural-language cooking durations from recipe instruction steps
 * (e.g., "5 to 6 minutes", "4 mins", "30 seconds", "1 hour") into seconds
 * so Cook Mode can offer a one-tap countdown timer per step.
 */

/**
 * Extracts the first cooking duration in seconds from a step instruction.
 * Returns `null` if no recognizable duration is found.
 */
export function extractDurationSeconds(stepText: string): number | null {
  if (!stepText || typeof stepText !== 'string') {
    return null;
  }

  // Match ranges like "5-6 minutes" or "5 to 6 mins" -> take the upper bound for safety
  const rangeMatch = stepText.match(
    /\b(\d+)\s*(?:-|–|to)\s*(\d+)\s*(hours?|hrs?|hr|minutes?|mins?|min|seconds?|secs?|sec)\b/i,
  );
  if (rangeMatch) {
    const upperValue = Number(rangeMatch[2]);
    return toSeconds(upperValue, rangeMatch[3]);
  }

  // Match single durations like "4 minutes", "30 secs", "1 hr"
  const singleMatch = stepText.match(
    /\b(\d+)\s*(hours?|hrs?|hr|minutes?|mins?|min|seconds?|secs?|sec)\b/i,
  );
  if (singleMatch) {
    const value = Number(singleMatch[1]);
    return toSeconds(value, singleMatch[2]);
  }

  return null;
}

function toSeconds(value: number, unit: string): number | null {
  if (!Number.isFinite(value) || value <= 0) {
    return null;
  }
  const normalized = unit.toLowerCase();
  if (normalized.startsWith('h')) {
    return Math.round(value * 3600);
  }
  if (normalized.startsWith('m')) {
    return Math.round(value * 60);
  }
  return Math.round(value);
}

/**
 * Formats a non-negative number of seconds as `MM:SS` (or `H:MM:SS` when >= 1 hour).
 */
export function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;

  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');

  if (hours > 0) {
    return `${hours}:${mm}:${ss}`;
  }
  return `${mm}:${ss}`;
}
