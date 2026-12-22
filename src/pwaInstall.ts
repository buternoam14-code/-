export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
  prompt: () => Promise<void>;
}

declare global {
  interface Window {
    __ayalonDeferredPrompt?: BeforeInstallPromptEvent | null;
    __ayalonAppInstalled?: boolean;
  }
}

export interface PWAInstallSnapshot {
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
}

const listeners = new Set<() => void>();
let initialized = false;

function checkIsStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true ||
    window.__ayalonAppInstalled === true
  );
}

function checkIsIOS(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent.toLowerCase();
  return (
    /iphone|ipad|ipod/.test(ua) ||
    (ua.includes('macintosh') && navigator.maxTouchPoints > 1)
  );
}

function notify(): void {
  for (const listener of listeners) {
    listener();
  }
}

/** Attaches global beforeinstallprompt & appinstalled listeners once as early as possible */
export function initPWAInstallListener(): void {
  if (typeof window === 'undefined' || initialized) return;
  initialized = true;

  window.addEventListener('beforeinstallprompt', (event: Event) => {
    event.preventDefault();
    window.__ayalonDeferredPrompt = event as BeforeInstallPromptEvent;
    notify();
  });

  window.addEventListener('appinstalled', () => {
    window.__ayalonDeferredPrompt = null;
    window.__ayalonAppInstalled = true;
    notify();
  });

  // Also re-check if display-mode transitions to standalone
  const mql = window.matchMedia('(display-mode: standalone)');
  if (typeof mql.addEventListener === 'function') {
    mql.addEventListener('change', notify);
  }
}

export function getPWAInstallSnapshot(): PWAInstallSnapshot {
  return {
    isInstallable: typeof window !== 'undefined' && Boolean(window.__ayalonDeferredPrompt),
    isInstalled: checkIsStandalone(),
    isIOS: checkIsIOS(),
  };
}

export function subscribePWAInstall(listener: () => void): () => void {
  initPWAInstallListener();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export async function promptPWAInstall(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  const deferredPrompt = window.__ayalonDeferredPrompt;
  if (!deferredPrompt) return false;

  // Clear immediately because Chrome only permits calling prompt() once per event instance
  window.__ayalonDeferredPrompt = null;
  notify();

  try {
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      window.__ayalonAppInstalled = true;
      notify();
      return true;
    }
    return false;
  } catch {
    return false;
  }
}
