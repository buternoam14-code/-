import { useCallback, useEffect, useState } from 'react';
import {
  getPWAInstallSnapshot,
  promptPWAInstall,
  subscribePWAInstall,
} from '../pwaInstall';

export function usePWAInstall() {
  const [snapshot, setSnapshot] = useState(() => getPWAInstallSnapshot());

  useEffect(() => {
    // Sync immediately in case beforeinstallprompt fired before mount
    setSnapshot(getPWAInstallSnapshot());
    return subscribePWAInstall(() => {
      setSnapshot(getPWAInstallSnapshot());
    });
  }, []);

  const install = useCallback(async (): Promise<boolean> => {
    return promptPWAInstall();
  }, []);

  return {
    isInstallable: snapshot.isInstallable,
    isInstalled: snapshot.isInstalled,
    isIOS: snapshot.isIOS,
    install,
  };
}
