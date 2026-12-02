import { useCallback, useState } from 'react';

export type ToastType = 'success' | 'info' | 'error';

export interface ToastState {
  id: number;
  message: string;
  type: ToastType;
}

export type ShowToast = (message: string, type?: ToastType) => void;

/** Estado e disparo das notificações (toast) do app. */
export function useToast(durationMs = 3500) {
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast: ShowToast = useCallback(
    (message, type = 'success') => {
      const id = Date.now();
      setToast({ id, message, type });
      setTimeout(() => {
        setToast(prev => (prev?.id === id ? null : prev));
      }, durationMs);
    },
    [durationMs]
  );

  return { toast, showToast };
}
