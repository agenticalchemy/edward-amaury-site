import { useEffect, useState } from "react";
import { OPEN_COOKIE_SETTINGS, readConsent, saveConsent, type Consent } from "@/lib/cookie-consent";

export default function CookieBanner() {
  const [open, setOpen] = useState(() => readConsent() === null);

  useEffect(() => {
    const reopen = () => setOpen(true);
    window.addEventListener(OPEN_COOKIE_SETTINGS, reopen);
    return () => window.removeEventListener(OPEN_COOKIE_SETTINGS, reopen);
  }, []);

  if (!open) return null;

  function choose(consent: Consent) {
    saveConsent(consent);
    setOpen(false);
  }

  const button = "flex-1 sm:flex-none rounded-lg border-2 border-[#1a3a4a] px-4 py-2 text-sm font-semibold";

  return (
    <div role="region" aria-label="Cookie choice" className="fixed inset-x-0 bottom-0 z-50 p-2 sm:p-4">
      <div className="mx-auto max-w-3xl rounded-xl bg-white p-4 shadow-2xl ring-1 ring-black/10 sm:flex sm:items-center sm:gap-5">
        <div className="flex-1">
          <p className="text-sm font-bold text-[#1a3a4a] sm:text-base">Are you happy for us to use cookies?</p>
          <p className="mt-1 text-xs text-gray-700 sm:text-sm">
            With your OK, we use cookies to see how people use this site and which of our ads bring them here. Say no
            and the site works the same.{" "}
            <a href="/privacy-policy#cookies" className="underline">
              Read more
            </a>
          </p>
        </div>
        <div className="mt-3 flex gap-2 sm:mt-0 sm:shrink-0">
          <button type="button" onClick={() => choose("denied")} className={`${button} bg-white text-[#1a3a4a]`}>
            No thanks
          </button>
          <button type="button" onClick={() => choose("granted")} className={`${button} bg-[#1a3a4a] text-white`}>
            Yes, that's fine
          </button>
        </div>
      </div>
    </div>
  );
}
