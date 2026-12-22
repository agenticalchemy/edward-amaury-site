declare global {
  interface Window {
    eaLoadTags?: () => void;
  }
}

export type Consent = "granted" | "denied";

// Same key is read by the inline script in index.html.
const CONSENT_KEY = "ea_cookie_consent";
export const OPEN_COOKIE_SETTINGS = "ea:open-cookie-settings";
export const CONSENT_CHANGED = "ea:cookie-consent-changed";

export function readConsent(): Consent | null {
  try {
    const v = localStorage.getItem(CONSENT_KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return null;
  }
}

// Also runs at startup after a "no": tags that were running can write their
// cookies back while the page is closing.
export function clearTrackingCookies(): void {
  try {
    // _gcl_ls is Google Ads; the keys holding the phone number are its number swap.
    Object.keys(localStorage)
      .filter((k) => k.startsWith("_gcl") || k.includes("01228272395"))
      .forEach((k) => localStorage.removeItem(k));
  } catch {
    /* ignore */
  }
  const parts = window.location.hostname.split(".");
  const domains = ["", ...parts.map((_, i) => `; domain=.${parts.slice(i).join(".")}`)];
  for (const cookie of document.cookie.split(";")) {
    const name = cookie.split("=")[0].trim();
    if (!/^(_ga|_gcl|_gid|_gat|_clck|_clsk|gwcc)/.test(name)) continue;
    for (const d of domains) document.cookie = `${name}=; Max-Age=0; path=/${d}`;
  }
}

export function saveConsent(consent: Consent): void {
  const before = readConsent();
  try {
    localStorage.setItem(CONSENT_KEY, consent);
  } catch {
    /* storage blocked: the choice still applies to this page view */
  }
  if (consent === "granted") {
    window.eaLoadTags?.();
    window.dispatchEvent(new Event(CONSENT_CHANGED));
    return;
  }
  clearTrackingCookies();
  clearAdStore();
  // Tags already running can only be stopped by a fresh page load.
  if (before === "granted") window.location.reload();
}

// Ad details from the landing URL. Kept in memory for the visit, and only
// written to the visitor's device once they have said yes.
const memory = new Map<string, string>();

export function adStoreSet(key: string, value: string): void {
  memory.set(key, value);
  if (readConsent() !== "granted") return;
  try {
    sessionStorage.setItem(key, value);
  } catch {
    /* ignore */
  }
}

export function adStoreGet(key: string): string | null {
  const held = memory.get(key);
  if (held) return held;
  if (readConsent() !== "granted") return null;
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

export function persistAdStore(): void {
  memory.forEach((value, key) => adStoreSet(key, value));
}

function clearAdStore(): void {
  try {
    Object.keys(sessionStorage)
      .filter((k) => k.startsWith("ea_ad_"))
      .forEach((k) => sessionStorage.removeItem(k));
  } catch {
    /* ignore */
  }
}
