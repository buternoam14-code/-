import React from 'react';
import { createRoot } from 'react-dom/client';
import { initPWAInstallListener } from './pwaInstall';
import App from './App.tsx';
import './index.css';

// Capture beforeinstallprompt immediately before auth/home screen components mount
initPWAInstallListener();

// Clear legacy ayalon-runner-v1 cache that could serve mismatched cached modules
if ('caches' in window) {
  caches
    .keys()
    .then((keys) =>
      Promise.all(
        keys
          .filter((key) => key.startsWith('ayalon-runner-') && key !== 'ayalon-runner-v2')
          .map((key) => caches.delete(key)),
      ),
    )
    .catch(() => {});
}

if ('serviceWorker' in navigator) {
  const registerSW = () => {
    navigator.serviceWorker
      .register('/sw.js')
      .then((reg) => {
        reg.update().catch(() => {});
      })
      .catch(() => {
        // Ignore registration failures in unsupported/preview contexts
      });
  };
  if (document.readyState === 'complete') {
    registerSW();
  } else {
    window.addEventListener('load', registerSW, { once: true });
  }
}

interface BoundaryState {
  hasError: boolean;
}

class AppErrorBoundary extends React.Component<{ children: React.ReactNode }, BoundaryState> {
  state: BoundaryState = { hasError: false };

  static getDerivedStateFromError(): BoundaryState {
    return { hasError: true };
  }

  private handleReload = () => {
    const cacheStorage = globalThis.caches;
    if (cacheStorage) {
      cacheStorage
        .keys()
        .then((keys) => Promise.all(keys.map((k) => cacheStorage.delete(k))))
        .catch(() => {})
        .finally(() => window.location.reload());
      return;
    }
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="flex h-[100dvh] w-full flex-col items-center justify-center gap-4 bg-[#0F172A] px-6 text-center text-white"
        >
          <p className="font-display text-xl font-black">אופס, הייתה תקלה בטעינה</p>
          <button
            type="button"
            onClick={this.handleReload}
            className="rounded-2xl bg-amber-400 px-6 py-3 font-display text-base font-black text-slate-900 shadow-lg active:scale-95"
          >
            טען מחדש
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <AppErrorBoundary>
    <App />
  </AppErrorBoundary>,
);
