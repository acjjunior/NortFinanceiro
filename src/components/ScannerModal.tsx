import React, { useState, useEffect, useRef } from 'react';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import { 
  Camera, 
  CameraOff, 
  Flashlight, 
  X, 
  Volume2, 
  VolumeX, 
  Plus, 
  Minus, 
  CheckCircle2, 
  AlertCircle, 
  Barcode, 
  Layers, 
  Search, 
  ArrowRight,
  PackagePlus,
  RefreshCw,
  Sparkles
} from 'lucide-react';
import { InventoryItem, ScannedBatchItem, WarehouseLocation } from '../types/inventory';
import { soundManager } from '../utils/sound';

interface ScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: InventoryItem[];
  locations: WarehouseLocation[];
  activeLocationId: string;
  onQuickMovement: (itemId: string, type: 'ENTRADA' | 'SAIDA', quantity: number, notes?: string) => void;
  onAddNewWithBarcode?: (barcode: string) => void;
  onSelectItem?: (item: InventoryItem) => void;
}

export const ScannerModal: React.FC<ScannerModalProps> = ({
  isOpen,
  onClose,
  items,
  locations,
  activeLocationId,
  onQuickMovement,
  onAddNewWithBarcode,
  onSelectItem,
}) => {
  const [scannerActive, setScannerActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameras, setCameras] = useState<{ id: string; label: string }[]>([]);
  const [selectedCameraId, setSelectedCameraId] = useState<string>('');
  const [torchOn, setTorchOn] = useState(false);
  const [hasTorch, setHasTorch] = useState(false);
  const [isMuted, setIsMuted] = useState(soundManager.getMuted());
  
  // Scanning modes
  const [isBatchMode, setIsBatchMode] = useState(false);
  const [batchItems, setBatchItems] = useState<ScannedBatchItem[]>([]);
  
  // Last scanned barcode
  const [lastScannedCode, setLastScannedCode] = useState<string>('');
  const [matchedItem, setMatchedItem] = useState<InventoryItem | null>(null);
  const [manualInput, setManualInput] = useState('');
  const [quickQty, setQuickQty] = useState(1);
  const [feedbackMessage, setFeedbackMessage] = useState<{ type: 'success' | 'warn' | 'error'; text: string } | null>(null);

  const html5QrCodeRef = useRef<Html5Qrcode | null>(null);
  const scannerContainerId = 'interactive-barcode-scanner';
  const scanCooldownRef = useRef<number>(0);

  // Synchronize sound state
  const toggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    soundManager.setMuted(next);
  };

  // Find target location for movements
  const targetLocation = locations.find(l => l.id === activeLocationId) || locations.find(l => l.id !== 'loc-all') || locations[1];

  // Initialize camera scanner when modal opens
  useEffect(() => {
    if (!isOpen) {
      stopScanner();
      setMatchedItem(null);
      setLastScannedCode('');
      setFeedbackMessage(null);
      return;
    }

    // Modal opened
    Html5Qrcode.getCameras()
      .then(devices => {
        if (devices && devices.length) {
          setCameras(devices);
          // Prefer environment (back) camera
          const backCam = devices.find(d => 
            d.label.toLowerCase().includes('back') || 
            d.label.toLowerCase().includes('traseira') ||
            d.label.toLowerCase().includes('environment')
          );
          setSelectedCameraId(backCam ? backCam.id : devices[0].id);
        } else {
          setCameraError('Nenhuma câmera encontrada no dispositivo.');
        }
      })
      .catch(err => {
        console.warn('Erro ao listar câmeras:', err);
        setCameraError('Acesso à câmera não concedido ou indisponível.');
      });

    return () => {
      stopScanner();
    };
  }, [isOpen]);

  // Start scanner when camera is selected
  useEffect(() => {
    if (isOpen && selectedCameraId && !scannerActive) {
      startScanner(selectedCameraId);
    }
  }, [isOpen, selectedCameraId]);

  const startScanner = async (cameraId: string) => {
    try {
      setCameraError(null);
      if (html5QrCodeRef.current) {
        try {
          await html5QrCodeRef.current.stop();
        } catch {
          // ignore
        }
      }

      const html5QrCode = new Html5Qrcode(scannerContainerId, {
        formatsToSupport: [
          Html5QrcodeSupportedFormats.EAN_13,
          Html5QrcodeSupportedFormats.EAN_8,
          Html5QrcodeSupportedFormats.CODE_128,
          Html5QrcodeSupportedFormats.CODE_39,
          Html5QrcodeSupportedFormats.UPC_A,
          Html5QrcodeSupportedFormats.UPC_E,
          Html5QrcodeSupportedFormats.QR_CODE,
        ],
        verbose: false,
      });
      html5QrCodeRef.current = html5QrCode;

      const config = {
        fps: 15,
        qrbox: { width: 280, height: 180 },
        aspectRatio: 1.333,
      };

      await html5QrCode.start(
        cameraId,
        config,
        (decodedText) => {
          handleBarcodeDetected(decodedText);
        },
        () => {
          // Frame parsed without barcode - normal in video loop
        }
      );

      setScannerActive(true);

      // Check for torch capability
      try {
        const capabilities = html5QrCode.getRunningTrackCapabilities();
        if (capabilities && (capabilities as unknown as { torch?: boolean }).torch) {
          setHasTorch(true);
        }
      } catch {
        setHasTorch(false);
      }

    } catch (err: unknown) {
      console.error('Falha ao inicializar scanner:', err);
      const msg = err instanceof Error ? err.message : 'Falha ao iniciar vídeo';
      setCameraError(`Erro ao abrir a câmera: ${msg}. Você pode usar o modo manual abaixo.`);
      setScannerActive(false);
    }
  };

  const stopScanner = async () => {
    if (html5QrCodeRef.current) {
      try {
        if (html5QrCodeRef.current.isScanning) {
          await html5QrCodeRef.current.stop();
        }
        await html5QrCodeRef.current.clear();
      } catch (err) {
        console.warn('Erro ao finalizar scanner:', err);
      }
      html5QrCodeRef.current = null;
    }
    setScannerActive(false);
    setTorchOn(false);
  };

  const toggleTorch = async () => {
    if (!html5QrCodeRef.current || !hasTorch) return;
    try {
      const nextState = !torchOn;
      await html5QrCodeRef.current.applyVideoConstraints({
        advanced: [{ torch: nextState } as unknown as MediaTrackConstraintSet],
      });
      setTorchOn(nextState);
    } catch (err) {
      console.warn('Erro ao acionar lanterna', err);
    }
  };

  // Main barcode detection handler
  const handleBarcodeDetected = (rawBarcode: string) => {
    const cleanBarcode = rawBarcode.trim();
    if (!cleanBarcode) return;

    // Cooldown logic to prevent rapid double-scanning identical item
    const now = Date.now();
    if (cleanBarcode === lastScannedCode && now - scanCooldownRef.current < 1500) {
      return;
    }
    scanCooldownRef.current = now;

    // Find product in inventory
    const found = items.find(
      i => i.barcode === cleanBarcode || i.sku.toLowerCase() === cleanBarcode.toLowerCase()
    );

    setLastScannedCode(cleanBarcode);
    setMatchedItem(found || null);

    if (found) {
      if (isBatchMode) {
        soundManager.playBatchBeep();
        // Add to batch
        setBatchItems(prev => {
          const existing = prev.find(b => b.barcode === cleanBarcode);
          if (existing) {
            return prev.map(b => b.barcode === cleanBarcode ? { ...b, quantity: b.quantity + 1, timestamp: Date.now() } : b);
          }
          return [{ barcode: cleanBarcode, item: found, quantity: 1, timestamp: Date.now() }, ...prev];
        });
        setFeedbackMessage({ type: 'success', text: `+1 ${found.name} adicionado ao lote!` });
      } else {
        soundManager.playSuccessBeep();
        setFeedbackMessage({ type: 'success', text: `Item localizado: ${found.name}` });
      }
    } else {
      soundManager.playErrorBeep();
      setFeedbackMessage({
        type: 'warn',
        text: `Código ${cleanBarcode} não cadastrado na base da rede.`
      });
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualInput.trim()) return;
    handleBarcodeDetected(manualInput.trim());
    setManualInput('');
  };

  const handleApplyMovement = (type: 'ENTRADA' | 'SAIDA') => {
    if (!matchedItem) return;
    onQuickMovement(matchedItem.id, type, quickQty, `Movimento via Leitor Barcode (${targetLocation.name})`);
    soundManager.playSuccessBeep();
    setFeedbackMessage({
      type: 'success',
      text: `${type === 'ENTRADA' ? 'Entrada de' : 'Baixa de'} ${quickQty} ${matchedItem.unit} registrada com sucesso!`
    });
    setQuickQty(1);
  };

  const handleProcessBatch = (type: 'ENTRADA' | 'SAIDA') => {
    if (batchItems.length === 0) return;
    batchItems.forEach(b => {
      if (b.item) {
        onQuickMovement(b.item.id, type, b.quantity, `Processamento de Lote via Leitor de Código (${targetLocation.name})`);
      }
    });
    soundManager.playSuccessBeep();
    setFeedbackMessage({
      type: 'success',
      text: `Lote com ${batchItems.reduce((acc, c) => acc + c.quantity, 0)} itens processado com sucesso (${type})!`
    });
    setBatchItems([]);
  };

  if (!isOpen) return null;

  return (
    <div id="scanner-modal-backdrop" className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div 
        id="scanner-modal-card" 
        className="relative w-full max-w-4xl max-h-[92vh] flex flex-col bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 bg-slate-900 text-white">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-lg border border-emerald-500/30">
              <Barcode className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white tracking-tight">Leitor de Código de Barras</h3>
                <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Tempo Real
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Unidade ativa: <strong className="text-slate-200">{targetLocation.name}</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Sound toggle */}
            <button
              id="toggle-sound-btn"
              onClick={toggleMute}
              title={isMuted ? 'Ativar bipe sonoro' : 'Silenciar bipe'}
              className="p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
            >
              {isMuted ? <VolumeX className="w-5 h-5 text-amber-400" /> : <Volume2 className="w-5 h-5 text-emerald-400" />}
            </button>

            {/* Torch toggle */}
            {hasTorch && (
              <button
                id="toggle-torch-btn"
                onClick={toggleTorch}
                title="Alternar lanterna"
                className={`p-2 rounded-lg transition-colors ${torchOn ? 'bg-amber-400 text-slate-900' : 'text-slate-300 hover:bg-slate-800'}`}
              >
                <Flashlight className="w-5 h-5" />
              </button>
            )}

            {/* Close button */}
            <button
              id="close-scanner-modal-btn"
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors ml-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 bg-slate-50">
          
          {/* Left Column: Video Camera View & Controls (7 cols) */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            
            {/* Mode Switcher Pills */}
            <div className="flex items-center justify-between bg-white p-1.5 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex items-center gap-1">
                <button
                  id="mode-single-btn"
                  onClick={() => setIsBatchMode(false)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 ${
                    !isBatchMode ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Barcode className="w-3.5 h-3.5" />
                  Leitura Única & Ação
                </button>
                <button
                  id="mode-batch-btn"
                  onClick={() => setIsBatchMode(true)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 ${
                    isBatchMode ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  Modo Lote Contínuo
                  {batchItems.length > 0 && (
                    <span className="ml-1 px-1.5 py-0.2 text-[10px] bg-white text-emerald-800 rounded-full font-bold">
                      {batchItems.reduce((a, b) => a + b.quantity, 0)}
                    </span>
                  )}
                </button>
              </div>

              {/* Camera Switcher Dropdown if multi-cam */}
              {cameras.length > 1 && (
                <div className="flex items-center gap-1">
                  <select
                    id="camera-select"
                    value={selectedCameraId}
                    onChange={(e) => {
                      setSelectedCameraId(e.target.value);
                      startScanner(e.target.value);
                    }}
                    className="text-xs bg-slate-100 text-slate-700 border border-slate-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-slate-900"
                  >
                    {cameras.map(c => (
                      <option key={c.id} value={c.id}>
                        {c.label || `Câmera ${c.id.slice(0, 5)}`}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Video Viewport Box */}
            <div className="relative rounded-2xl overflow-hidden bg-slate-950 aspect-[4/3] flex flex-col items-center justify-center border-2 border-slate-900 shadow-inner group">
              <div 
                id={scannerContainerId} 
                className="w-full h-full flex items-center justify-center overflow-hidden" 
              />

              {/* Aiming Reticle Overlay */}
              {scannerActive && (
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <div className="relative w-64 h-40 border-2 border-emerald-400/70 rounded-xl shadow-[0_0_20px_rgba(16,185,129,0.3)]">
                    {/* Animated laser scan line */}
                    <div className="absolute left-0 right-0 h-0.5 bg-emerald-400 shadow-[0_0_8px_#34d399] animate-pulse top-1/2 -translate-y-1/2" />
                    <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-emerald-400 rounded-tl" />
                    <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-emerald-400 rounded-tr" />
                    <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-emerald-400 rounded-bl" />
                    <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-emerald-400 rounded-br" />
                  </div>
                  <p className="mt-3 text-xs font-mono font-medium text-emerald-300 bg-slate-950/80 px-3 py-1 rounded-full border border-emerald-500/20 backdrop-blur-xs">
                    Alinhe o código de barras no centro
                  </p>
                </div>
              )}

              {/* Camera Error or Fallback Message */}
              {cameraError && (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 bg-slate-900/95 text-center text-white">
                  <CameraOff className="w-10 h-10 text-amber-400 mb-3" />
                  <p className="text-sm font-semibold text-slate-200 mb-1">{cameraError}</p>
                  <p className="text-xs text-slate-400 max-w-sm mb-4">
                    Você pode usar o campo manual ou os códigos de demonstração abaixo para testar instantaneamente.
                  </p>
                  {cameras.length > 0 && (
                    <button
                      onClick={() => startScanner(selectedCameraId || cameras[0].id)}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Tentar Reconectar Câmera
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Manual Barcode Input & Scanner Hardware simulation */}
            <form onSubmit={handleManualSubmit} className="flex gap-2">
              <div className="relative flex-1">
                <input
                  id="manual-barcode-input"
                  type="text"
                  value={manualInput}
                  onChange={(e) => setManualInput(e.target.value)}
                  placeholder="Digitar código EAN-13, SKU ou usar leitor USB/Bluetooth..."
                  className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-xl text-xs sm:text-sm font-mono focus:outline-none focus:ring-2 focus:ring-slate-900 shadow-xs"
                />
                <Barcode className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
              <button
                id="manual-barcode-submit-btn"
                type="submit"
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs"
              >
                <Search className="w-3.5 h-3.5" />
                Buscar
              </button>
            </form>

            {/* Quick Demo Simulator Buttons */}
            <div className="bg-slate-100/80 p-3 rounded-xl border border-slate-200">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-500" />
                  Simular Leitura Rápida (Clique para testar):
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {items.slice(0, 5).map(item => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleBarcodeDetected(item.barcode)}
                    className="px-2.5 py-1 bg-white hover:bg-emerald-50 hover:border-emerald-300 text-slate-700 hover:text-emerald-800 border border-slate-200 rounded-lg text-xs font-mono transition-all text-left shadow-2xs"
                  >
                    {item.barcode} <span className="text-slate-400 font-sans text-[10px]">({item.sku})</span>
                  </button>
                ))}
              </div>
            </div>

          </div>

          {/* Right Column: Scan Result & Actions (5 cols) */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            
            {/* Status Feedback Toast Banner */}
            {feedbackMessage && (
              <div className={`p-3 rounded-xl border flex items-center gap-2.5 text-xs font-medium animate-fadeIn ${
                feedbackMessage.type === 'success' 
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800' 
                  : feedbackMessage.type === 'warn' 
                  ? 'bg-amber-50 border-amber-200 text-amber-900' 
                  : 'bg-rose-50 border-rose-200 text-rose-900'
              }`}>
                {feedbackMessage.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                )}
                <span className="flex-1">{feedbackMessage.text}</span>
              </div>
            )}

            {/* If Batch Mode is Active */}
            {isBatchMode ? (
              <div className="flex-1 bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <Layers className="w-4 h-4 text-emerald-600" />
                      Lote de Itens Escaneados
                    </h4>
                    <span className="text-xs font-semibold px-2 py-0.5 bg-slate-100 text-slate-700 rounded-full">
                      {batchItems.reduce((acc, c) => acc + c.quantity, 0)} unid.
                    </span>
                  </div>

                  <div className="mt-3 max-h-60 overflow-y-auto space-y-2 pr-1">
                    {batchItems.length === 0 ? (
                      <div className="py-12 text-center text-slate-400">
                        <Barcode className="w-8 h-8 mx-auto mb-2 opacity-40" />
                        <p className="text-xs">Aproxime os produtos da câmera para acumular leitura contínua em lote.</p>
                      </div>
                    ) : (
                      batchItems.map((b) => (
                        <div 
                          key={b.barcode} 
                          className="flex items-center justify-between p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                        >
                          <div className="min-w-0 pr-2">
                            <p className="text-xs font-bold text-slate-900 truncate">
                              {b.item ? b.item.name : 'Item não identificado'}
                            </p>
                            <p className="text-[11px] font-mono text-slate-500">
                              {b.barcode} {b.item && `• ${b.item.sku}`}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              onClick={() => {
                                setBatchItems(prev => prev.map(item => {
                                  if (item.barcode === b.barcode) {
                                    return { ...item, quantity: Math.max(1, item.quantity - 1) };
                                  }
                                  return item;
                                }));
                              }}
                              className="w-6 h-6 rounded-md bg-white border border-slate-300 text-slate-700 flex items-center justify-center hover:bg-slate-100 text-xs font-bold"
                            >
                              -
                            </button>
                            <span className="w-7 text-center font-mono font-bold text-xs text-slate-900">
                              {b.quantity}
                            </span>
                            <button
                              onClick={() => {
                                setBatchItems(prev => prev.map(item => {
                                  if (item.barcode === b.barcode) {
                                    return { ...item, quantity: item.quantity + 1 };
                                  }
                                  return item;
                                }));
                              }}
                              className="w-6 h-6 rounded-md bg-white border border-slate-300 text-slate-700 flex items-center justify-center hover:bg-slate-100 text-xs font-bold"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {batchItems.length > 0 && (
                  <div className="pt-4 border-t border-slate-100 mt-4 space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => handleProcessBatch('ENTRADA')}
                        className="py-2.5 px-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 shadow-sm"
                      >
                        <Plus className="w-4 h-4" />
                        Confirmar Entrada Geral
                      </button>
                      <button
                        onClick={() => handleProcessBatch('SAIDA')}
                        className="py-2.5 px-3 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 shadow-sm"
                      >
                        <Minus className="w-4 h-4" />
                        Confirmar Baixa Geral
                      </button>
                    </div>
                    <button
                      onClick={() => setBatchItems([])}
                      className="w-full py-1.5 text-xs text-slate-500 hover:text-slate-800 transition-colors"
                    >
                      Limpar lista do lote
                    </button>
                  </div>
                )}
              </div>
            ) : matchedItem ? (
              /* Matched Product Card */
              <div className="flex-1 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-start gap-3">
                    {matchedItem.imageUrl ? (
                      <img 
                        src={matchedItem.imageUrl} 
                        alt={matchedItem.name} 
                        className="w-16 h-16 rounded-xl object-cover border border-slate-200 shrink-0" 
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 shrink-0">
                        <Barcode className="w-8 h-8" />
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-slate-100 text-slate-700">
                        {matchedItem.category}
                      </span>
                      <h4 className="text-sm font-bold text-slate-900 mt-1 leading-snug">
                        {matchedItem.name}
                      </h4>
                      <p className="text-xs font-mono text-slate-500 mt-0.5">
                        SKU: <strong className="text-slate-700">{matchedItem.sku}</strong> • EAN: {matchedItem.barcode}
                      </p>
                    </div>
                  </div>

                  {/* Stock by active location */}
                  <div className="mt-4 p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="text-xs text-slate-600 font-medium">Estoque nesta unidade:</span>
                      <span className="text-base font-bold font-mono text-slate-900">
                        {matchedItem.stocks[targetLocation.id] ?? 0} {matchedItem.unit}
                      </span>
                    </div>

                    <div className="flex justify-between items-center text-[11px] text-slate-500">
                      <span>Total em toda a Rede:</span>
                      <span className="font-mono font-semibold">
                        {(Object.values(matchedItem.stocks) as number[]).reduce((a, b) => a + b, 0)} {matchedItem.unit}
                      </span>
                    </div>

                    {/* Stock status indicator */}
                    {(() => {
                      const totalStock: number = (Object.values(matchedItem.stocks) as number[]).reduce((a, b) => a + b, 0);
                      if (totalStock <= 0) {
                        return (
                          <div className="mt-2 text-[11px] text-rose-700 font-semibold flex items-center gap-1">
                            <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
                            Estoque Esgotado!
                          </div>
                        );
                      }
                      if (totalStock <= matchedItem.minStock) {
                        return (
                          <div className="mt-2 text-[11px] text-amber-700 font-semibold flex items-center gap-1">
                            <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                            Abaixo do Estoque Mínimo ({matchedItem.minStock} {matchedItem.unit})
                          </div>
                        );
                      }
                      return null;
                    })()}
                  </div>

                  {/* Pricing & Shelf */}
                  <div className="grid grid-cols-2 gap-2 mt-3 text-xs">
                    <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                      <span className="text-[10px] text-slate-500 uppercase tracking-wide">Preço de Venda</span>
                      <p className="font-bold text-slate-900 mt-0.5">
                        R$ {matchedItem.salePrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </p>
                    </div>
                    <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                      <span className="text-[10px] text-slate-500 uppercase tracking-wide">Localização Física</span>
                      <p className="font-semibold text-slate-800 mt-0.5 truncate">
                        {matchedItem.shelfLocation || 'Não definida'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Quick Movement Action buttons */}
                <div className="pt-4 border-t border-slate-100 mt-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-700">Quantidade:</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => setQuickQty(Math.max(1, quickQty - 1))}
                        className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-sm"
                      >
                        -
                      </button>
                      <input
                        type="number"
                        min="1"
                        value={quickQty}
                        onChange={(e) => setQuickQty(Math.max(1, parseInt(e.target.value) || 1))}
                        className="w-14 h-8 text-center font-mono font-bold text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-900"
                      />
                      <button
                        onClick={() => setQuickQty(quickQty + 1)}
                        className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-sm"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      id="scanner-inbound-btn"
                      onClick={() => handleApplyMovement('ENTRADA')}
                      className="py-2.5 px-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-sm active:scale-98"
                    >
                      <Plus className="w-4 h-4" />
                      + Entrada de Estoque
                    </button>
                    <button
                      id="scanner-outbound-btn"
                      onClick={() => handleApplyMovement('SAIDA')}
                      className="py-2.5 px-3 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-sm active:scale-98"
                    >
                      <Minus className="w-4 h-4" />
                      - Baixa / Saída
                    </button>
                  </div>

                  {onSelectItem && (
                    <button
                      onClick={() => {
                        onSelectItem(matchedItem);
                        onClose();
                      }}
                      className="w-full py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center justify-center gap-1 transition-colors"
                    >
                      Abrir Detalhes Completos do Produto
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ) : lastScannedCode ? (
              /* Item not found card */
              <div className="flex-1 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col items-center justify-center text-center">
                <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mb-3">
                  <PackagePlus className="w-7 h-7" />
                </div>
                <h4 className="text-sm font-bold text-slate-900 mb-1">Código Não Encontrado</h4>
                <p className="text-xs text-slate-500 font-mono mb-4 px-3 py-1 bg-slate-100 rounded-lg">
                  {lastScannedCode}
                </p>
                <p className="text-xs text-slate-600 mb-6 max-w-xs">
                  Nenhum produto cadastrado na rede com este código de barras ou SKU. Deseja cadastrar agora?
                </p>
                {onAddNewWithBarcode && (
                  <button
                    onClick={() => {
                      onAddNewWithBarcode(lastScannedCode);
                      onClose();
                    }}
                    className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors shadow-sm"
                  >
                    <Plus className="w-4 h-4" />
                    Cadastrar Produto com este Código
                  </button>
                )}
              </div>
            ) : (
              /* Standby / Waiting for scan state */
              <div className="flex-1 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col items-center justify-center text-center">
                <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
                  <Barcode className="w-8 h-8" />
                </div>
                <h4 className="text-sm font-bold text-slate-900 mb-1">Aguardando Leitura</h4>
                <p className="text-xs text-slate-500 max-w-xs leading-relaxed">
                  Aponte a câmera para um código de barras EAN-13, Code 128, QR Code ou utilize um leitor de código manual.
                </p>
                <div className="mt-4 pt-4 border-t border-slate-100 w-full text-left">
                  <div className="text-[11px] font-semibold text-slate-500 mb-1">Dicas operacionais:</div>
                  <ul className="text-[11px] text-slate-600 space-y-1 list-disc list-inside">
                    <li>Mantenha boa iluminação sobre a embalagem.</li>
                    <li>Utilize o <strong>Modo Lote</strong> para contagem sequencial.</li>
                    <li>Leitores USB funcionam automaticamente pelo teclado.</li>
                  </ul>
                </div>
              </div>
            )}

          </div>

        </div>

      </div>
    </div>
  );
};
