export const initials = (name?: string) =>
  (name || 'Student').split(' ').filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('');

/** Hand-off for the scanned image between the Scan and Answer screens (too big for route params). */
export const pendingScan: { base64?: string; uri?: string } = {};
