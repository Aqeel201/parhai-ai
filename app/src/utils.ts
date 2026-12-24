import Constants from 'expo-constants';
export const initials = (name?: string) =>
  (name || 'Student').split(' ').filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('');


export const WEBSITE = 'https://aqeel201.github.io/parhai-ai-website/';
export const appVersion = () => Constants.expoConfig?.version ?? '0.4.0';
/** Hand-off for the scanned (cropped) image between the Scan and Answer screens (too big for route params). */
export const pendingScan: { base64?: string; uri?: string; cropped?: boolean } = {};
