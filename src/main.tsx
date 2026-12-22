import { createRoot } from 'react-dom/client';
import { initPWAInstallListener } from './pwaInstall';
import App from './App.tsx';
import './index.css';

// Capture beforeinstallprompt immediately before auth/home screen components mount
initPWAInstallListener();

if ('serviceWorker' in navigator) {
  const registerSW = () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Ignore registration failures in unsupported/preview contexts
    });
  };
  if (document.readyState === 'complete') {
    registerSW();
  } else {
    window.addEventListener('load', registerSW, { once: true });
  }
}

createRoot(document.getElementById('root')!).render(<App />);
