import { useEffect, useRef, useState } from 'react';
import { BrandName } from './BrandName';

/* First-visit license agreement gate.
   Shows the SAME license text that already lives in the app
   (PrivacyView "License — please do not copy") in a popup.
   Accept stores acceptance (version + date) on this device and the
   app continues. Reject closes the app. Bump AGREEMENT_VERSION if
   the agreement text ever changes, and everyone sees it again. */
export const AGREEMENT_VERSION = 1;
const ACCEPT_KEY = `hd_license_accepted_v${AGREEMENT_VERSION}`;

export function hasAcceptedLicense(): boolean {
  try {
    const raw = localStorage.getItem(ACCEPT_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as { version?: number };
    return parsed?.version === AGREEMENT_VERSION;
  } catch {
    return false;
  }
}

function storeAcceptance() {
  try {
    localStorage.setItem(
      ACCEPT_KEY,
      JSON.stringify({
        version: AGREEMENT_VERSION,
        acceptedAt: new Date().toISOString(),
      })
    );
  } catch {
    // storage unavailable: app still continues for this session
  }
}

/* Exact existing license wording from the app (PrivacyView). */
function LicenseText() {
  return (
    <>
      <h2 className="text-xl font-bold text-[#faf9f6] mb-2">
        License — please do not copy
      </h2>
      <p className="mb-4">
        © 2027 Abyaan Basit. All rights reserved. <BrandName /> — its
        code, design, name, mascots, and original curation — may not be
        copied, republished, redistributed, or sold, in whole or in part,
        without written permission from Abyaan Basit. Please do not copy this
        app and paste it as your own.
      </p>
      <p>
        Books, reports, and other third-party content indexed here belong to
        their respective owners. This app is an index and curation layer; it
        does not claim ownership of third-party books or reports, and links
        point to their original sources where applicable.
      </p>
    </>
  );
}

export function LicenseGate({ onAccept }: { onAccept: () => void }) {
  const [closed, setClosed] = useState(false);
  const acceptRef = useRef<HTMLButtonElement>(null);
  const reviewRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    (closed ? reviewRef : acceptRef).current?.focus();
  }, [closed]);

  const handleAccept = () => {
    storeAcceptance();
    onAccept();
  };

  const handleReject = () => {
    setClosed(true);
    // Works for the installed app / script-opened windows; in a normal
    // browser tab this is ignored and the closed screen below stays.
    try {
      window.close();
    } catch {
      // closed screen remains
    }
  };

  if (closed) {
    return (
      <div className="min-h-dvh flex flex-col items-center justify-center bg-[#0e0e10] text-[#faf9f6] px-6 text-center">
        <img
          src="/icons/icon.svg"
          alt=""
          className="w-20 h-20 rounded-2xl mb-5"
        />
        <div className="text-2xl font-extrabold tracking-tight mb-3">
          <BrandName />
        </div>
        <p className="text-[#bdbdc3] max-w-sm mb-8">
          You declined the License Agreement, so the app is closed.
        </p>
        <button
          ref={reviewRef}
          type="button"
          onClick={() => setClosed(false)}
          className="px-5 py-3 rounded-[4px] bg-[#d01024] hover:bg-[#e5192d] text-white text-sm font-bold transition-colors"
        >
          Review agreement again
        </button>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/80 p-0 sm:p-6">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="License Agreement"
        className="w-full sm:max-w-lg max-h-dvh sm:max-h-[90dvh] flex flex-col bg-[#141416] border border-white/10 sm:rounded-lg shadow-2xl"
      >
        <div className="flex items-center gap-3 px-5 sm:px-6 pt-5 pb-4 border-b border-white/10">
          <img src="/icons/icon.svg" alt="" className="w-10 h-10 rounded-lg" />
          <div>
            <div className="font-extrabold tracking-tight">
              <BrandName />
            </div>
            <div className="text-sm text-[#bdbdc3]">License Agreement</div>
          </div>
        </div>

        <div className="overflow-y-auto px-5 sm:px-6 py-5 text-[15px] leading-[1.65] text-[#ceced3]">
          <LicenseText />
        </div>

        <div className="flex gap-3 px-5 sm:px-6 py-4 border-t border-white/10 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <button
            type="button"
            onClick={handleReject}
            className="flex-1 px-5 py-3 rounded-[4px] bg-[#232325] hover:bg-[#2c2c2f] text-[#faf9f6] text-sm font-bold transition-colors"
          >
            Reject
          </button>
          <button
            ref={acceptRef}
            type="button"
            onClick={handleAccept}
            className="flex-1 px-5 py-3 rounded-[4px] bg-[#d01024] hover:bg-[#e5192d] text-white text-sm font-bold transition-colors"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}
