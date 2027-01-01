import { useEffect, useState } from 'react';
import { Download, RefreshCw, X } from 'lucide-react';
import { BrandName } from './BrandName';
import {
  SW_UPDATE_EVENT,
  applyServiceWorkerUpdate,
  isStandaloneApp,
  onInstallAvailability,
  promptInstall,
} from '../utils/pwa';

/** Update toast: shown when a new web deploy is ready for the app. */
export function UpdateToast() {
  const [worker, setWorker] = useState<ServiceWorker | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const handler = (event: Event) => {
      const detail = (event as CustomEvent<{ worker: ServiceWorker }>).detail;
      setWorker(detail?.worker || null);
      setDismissed(false);
    };
    window.addEventListener(SW_UPDATE_EVENT, handler);
    return () => window.removeEventListener(SW_UPDATE_EVENT, handler);
  }, []);

  if (!worker || dismissed) return null;

  return (
    <div
      role="status"
      className="fixed left-1/2 bottom-24 sm:bottom-6 z-[60] w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 rounded-xl border border-[#d01024]/60 bg-[#141416] p-4 shadow-2xl shadow-black/60"
    >
      <p className="text-sm font-bold text-[#faf9f6]">
        New version available
      </p>
      <p className="mt-1 text-sm text-[#bdbdc3]">
        The website was updated, so the app can update too — same drawer,
        same data.
      </p>
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          onClick={() => applyServiceWorkerUpdate(worker)}
          className="inline-flex items-center gap-2 rounded-[4px] bg-[#d01024] px-3.5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#e5192d]"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Tap to update
        </button>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          className="inline-flex items-center gap-2 rounded-[4px] bg-[#232325] px-3.5 py-2.5 text-sm font-bold text-[#faf9f6] transition-colors hover:bg-[#2c2c2f]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
          Later
        </button>
      </div>
    </div>
  );
}

/** Install section for Account & Settings (English only). */
export function InstallAppSection() {
  const [available, setAvailable] = useState(false);
  const [message, setMessage] = useState('');
  const standalone = isStandaloneApp();

  useEffect(() => onInstallAvailability(setAvailable), []);

  const handleInstall = async () => {
    const accepted = await promptInstall();
    setMessage(
      accepted
        ? 'Installing… the app will appear on your home screen. ✅'
        : 'Install dismissed. You can install any time from here.'
    );
  };

  return (
    <div className="mt-7 border-t border-white/10 pt-5">
      <h3 className="text-sm font-bold uppercase tracking-wide text-[#bdbdc3]">
        Install the app
      </h3>
      {standalone ? (
        <p className="mt-1 text-sm leading-relaxed text-[#bdbdc3]">
          You are using the installed app. It updates automatically whenever
          the website changes, and your drawer data is shared between the
          website and the app.
        </p>
      ) : (
        <>
          <p className="mt-1 text-sm leading-relaxed text-[#bdbdc3]">
            Install <BrandName /> on your phone. The app and website
            are one and the same: every website update reaches the app
            automatically, and your books, streaks and badges stay in sync.
          </p>
          {available ? (
            <button
              type="button"
              onClick={() => void handleInstall()}
              className="mt-3 inline-flex items-center gap-2 rounded-[4px] bg-[#d01024] px-3.5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#e5192d]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Install app
            </button>
          ) : (
            <p className="mt-2 text-xs leading-relaxed text-[#8e8e95]">
              On Android Chrome: tap the ⋮ menu, then “Install app” or “Add
              to Home screen”. On iPhone Safari: tap Share, then “Add to
              Home Screen”.
            </p>
          )}
        </>
      )}
      {message && (
        <p
          className="mt-3 rounded-md bg-[#1a1a1d] px-3 py-2.5 text-sm text-[#ceced3]"
          role="status"
        >
          {message}
        </p>
      )}
    </div>
  );
}
