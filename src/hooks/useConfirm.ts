import { useCallback, useState } from 'react';

export interface ConfirmState {
  isOpen: boolean;
  title: string;
  message: string;
  detail?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'warning' | 'info';
  onConfirm: () => void;
}

export type ConfirmOptions = Omit<ConfirmState, 'isOpen'>;

/**
 * Confirmação dentro do app (substitui window.confirm, bloqueado em iframes).
 * `confirm(opts)` abre o modal; `closeConfirm()` fecha.
 */
export function useConfirm() {
  const [genericConfirm, setGenericConfirm] = useState<ConfirmState | null>(null);

  const confirm = useCallback((options: ConfirmOptions) => {
    setGenericConfirm({ isOpen: true, ...options });
  }, []);

  const closeConfirm = useCallback(() => setGenericConfirm(null), []);

  return { genericConfirm, confirm, closeConfirm };
}
