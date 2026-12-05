import { useEffect, useState } from 'react';

const LOW_DATA_KEY = 'fr_low_data_mode';

export function useNetworkAndData() {
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );
  const [lowDataMode, setLowDataMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(LOW_DATA_KEY) === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  function toggleLowDataMode() {
    setLowDataMode((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(LOW_DATA_KEY, String(next));
      } catch {
        // Ignore storage restrictions
      }
      return next;
    });
  }

  return { isOnline, lowDataMode, toggleLowDataMode };
}
