/**
 * Build-time metadata for the status-bar "instrument" readout (§5.4).
 * Evaluated once when this module is first imported during the build.
 */
function shortHash(input: string): string {
  // FNV-1a — deterministic, dependency-free.
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, '0').slice(0, 7);
}

const now = new Date();

export const BUILD = {
  id: shortHash(now.toISOString()),
  date: now,
  iso: now.toISOString(),
  year: now.getUTCFullYear(),
} as const;
