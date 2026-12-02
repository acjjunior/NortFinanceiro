import { useEffect, useRef } from 'react';

interface Options {
  /** F2: alterna o scanner por câmera. */
  onToggleScanner: () => void;
  /** Código lido por leitor USB/Bluetooth (teclado), já com Enter. */
  onBarcode: (code: string) => void;
  /** Tamanho mínimo para considerar um código válido. */
  minLength?: number;
  /** Intervalo máximo entre teclas para contar como o mesmo código (ms). */
  maxKeyGapMs?: number;
}

/** Atalho F2 e leitura de código de barras por leitor de teclado (USB/Bluetooth). */
export function useBarcodeKeyboardListener({
  onToggleScanner,
  onBarcode,
  minLength = 4,
  maxKeyGapMs = 100,
}: Options) {
  const bufferRef = useRef('');
  const lastKeyTimeRef = useRef(0);
  const handlersRef = useRef({ onToggleScanner, onBarcode });
  handlersRef.current = { onToggleScanner, onBarcode };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F2') {
        e.preventDefault();
        handlersRef.current.onToggleScanner();
        return;
      }

      const target = e.target as HTMLElement;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
        return;
      }

      const now = Date.now();
      if (now - lastKeyTimeRef.current > maxKeyGapMs) {
        bufferRef.current = '';
      }
      lastKeyTimeRef.current = now;

      if (e.key === 'Enter') {
        const scannedCode = bufferRef.current.trim();
        if (scannedCode.length >= minLength) {
          e.preventDefault();
          handlersRef.current.onBarcode(scannedCode);
        }
        bufferRef.current = '';
      } else if (e.key.length === 1) {
        bufferRef.current += e.key;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [minLength, maxKeyGapMs]);
}
