import { useMemo } from "react";
import { adStoreGet, adStoreSet } from "@/lib/cookie-consent";

const SESSION_KEY = "ea_ad_headline";

export function useAdHeadline(fallback: string): string {
  return useMemo(() => {
    const params = new URLSearchParams(window.location.search);

    // Explicit h1 param — set manually per campaign via Final URL
    // e.g. ?h1=UK+Spouse+Visa+Solicitors
    const h1 = params.get("h1");
    if (h1 && h1.trim().length > 0) {
      const decoded = decodeURIComponent(h1.trim());
      adStoreSet(SESSION_KEY, decoded);
      return decoded;
    }

    // Persisted from a previous page (e.g. landing → quiz journey)
    const stored = adStoreGet(SESSION_KEY);
    if (stored && stored.trim().length > 0) {
      return stored;
    }

    // Default — shows the landing page's built-in headline
    return fallback;
  }, [fallback]);
}
