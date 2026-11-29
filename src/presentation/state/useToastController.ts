import { useCallback, useEffect, useRef, useState } from 'react';

export function useToastController(durationMs = 2200) {
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback(
    (msg: string) => {
      setToastMessage(msg);
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      const timer = setTimeout(() => {
        setToastMessage(null);
      }, durationMs);
      if (typeof timer === 'object' && timer !== null && 'unref' in timer) {
        (timer as { unref: () => void }).unref();
      }
      timerRef.current = timer;
    },
    [durationMs],
  );

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  return { toastMessage, showToast };
}
