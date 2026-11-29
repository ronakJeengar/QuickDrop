import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { APP_CONSTANTS } from '../../core/constants';

const ToastMessageContext = createContext<string | null>(null);
const ToastDispatchContext = createContext<(msg: string) => void>(() => {});

export function useToastController(
  durationMs = APP_CONSTANTS.TOAST_DURATION_MS,
) {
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

/**
 * Isolated toast provider splitting dispatch (`showToast`) from message state
 * so showing/dismissing a toast never triggers tree-wide store re-renders.
 */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const { toastMessage, showToast } = useToastController();

  return React.createElement(
    ToastDispatchContext.Provider,
    { value: showToast },
    React.createElement(
      ToastMessageContext.Provider,
      { value: toastMessage },
      children,
    ),
  );
}

export function useToastDispatch(): (msg: string) => void {
  return useContext(ToastDispatchContext);
}

export function useToastMessage(): string | null {
  return useContext(ToastMessageContext);
}
