/* PWA wiring: one codebase for web + installed app.
   The installed app loads from the same origin, so every web deploy
   updates it automatically through the service worker. Account/guest
   data lives in the same origin storage (plus Supabase sync when
   configured), so web and app always share the same drawer. */

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

let deferredInstall: BeforeInstallPromptEvent | null = null;
const installListeners = new Set<(available: boolean) => void>();

function notifyInstall() {
  installListeners.forEach((fn) => fn(deferredInstall !== null));
}

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredInstall = event as BeforeInstallPromptEvent;
    notifyInstall();
  });
  window.addEventListener('appinstalled', () => {
    deferredInstall = null;
    notifyInstall();
  });
}

export function onInstallAvailability(
  fn: (available: boolean) => void
): () => void {
  installListeners.add(fn);
  fn(deferredInstall !== null);
  return () => {
    installListeners.delete(fn);
  };
}

export async function promptInstall(): Promise<boolean> {
  if (!deferredInstall) return false;
  const event = deferredInstall;
  deferredInstall = null;
  notifyInstall();
  await event.prompt();
  const choice = await event.userChoice;
  return choice.outcome === 'accepted';
}

export function isStandaloneApp(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as { standalone?: boolean }).standalone === true
  );
}

export const SW_UPDATE_EVENT = 'hd-sw-update';

export function registerServiceWorker(): void {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
  if (import.meta.env.DEV) return;

  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloading) return;
    reloading = true;
    window.location.reload();
  });

  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js', { scope: '/' })
      .then((registration) => {
        const announce = (worker: ServiceWorker | null) => {
          if (worker) {
            window.dispatchEvent(
              new CustomEvent(SW_UPDATE_EVENT, { detail: { worker } })
            );
          }
        };
        if (registration.waiting && navigator.serviceWorker.controller) {
          announce(registration.waiting);
        }
        registration.addEventListener('updatefound', () => {
          const installing = registration.installing;
          if (!installing) return;
          installing.addEventListener('statechange', () => {
            if (
              installing.state === 'installed' &&
              navigator.serviceWorker.controller
            ) {
              announce(registration.waiting || installing);
            }
          });
        });
        // Check for a new deploy when the app comes back to the front.
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') {
            void registration.update().catch(() => undefined);
          }
        });
      })
      .catch(() => undefined);
  });
}

export function applyServiceWorkerUpdate(worker: ServiceWorker | null): void {
  if (worker) {
    worker.postMessage({ type: 'SKIP_WAITING' });
  } else {
    window.location.reload();
  }
}
