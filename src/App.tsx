import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { 
  Building2, 
  Package, 
  ArrowLeftRight, 
  Barcode, 
  Plus, 
  Layers, 
  MapPin, 
  CheckCircle2, 
  AlertCircle,
  ExternalLink,
  ShieldCheck,
  Zap,
  Menu
} from 'lucide-react';
import { InventoryItem, MovementType, StockMovement, WarehouseLocation, Brand, Division, NetworkGroup } from './types/inventory';
import { storageService } from './services/storage';
import { soundManager } from './utils/sound';

import { Header } from './components/Header';
import { StockStats } from './components/StockStats';
import { ProductList } from './components/ProductList';
import { ScannerModal } from './components/ScannerModal';
import { ProductModal } from './components/ProductModal';
import { MovementModal } from './components/MovementModal';
import { ProductDetailModal } from './components/ProductDetailModal';
import { BarcodePrintModal } from './components/BarcodePrintModal';
import { BatchAuditModal } from './components/BatchAuditModal';
import { MovementsLedger } from './components/MovementsLedger';
import { StoresManagement } from './components/StoresManagement';
import { StoreModal } from './components/StoreModal';
import { BrandModal } from './components/BrandModal';
import { DivisionModal } from './components/DivisionModal';
import { NetworkGroupModal } from './components/NetworkGroupModal';
import { ConfirmDeleteStoreModal } from './components/ConfirmDeleteStoreModal';
import { ConfirmModal } from './components/ConfirmModal';

import { Sidebar, SidebarMenuId } from './components/Sidebar';
import { DashboardView } from './components/views/DashboardView';
import { TechnicalSheetView } from './components/views/TechnicalSheetView';
import { WeeklyOrderView } from './components/views/WeeklyOrderView';
import { QuotationView } from './components/views/QuotationView';
import { PurchaseOrdersView } from './components/views/PurchaseOrdersView';
import { SuppliersView } from './components/views/SuppliersView';
import { UsersView } from './components/views/UsersView';
import { ProductsCatalogView } from './components/views/ProductsCatalogView';
import { ReportsGameView } from './components/views/ReportsGameView';
import { purchaseStorageService } from './services/purchaseStorage';
import { TechnicalSheet, Supplier, PurchaseOrder, QuotationItem, AppUser } from './types/purchases';

export default function App() {
  // Core State
  const [items, setItems] = useState<InventoryItem[]>(() => storageService.getItems());
  const [movements, setMovements] = useState<StockMovement[]>(() => storageService.getMovements());
  const [locations, setLocations] = useState<WarehouseLocation[]>(() => storageService.getLocations());
  const [brands, setBrands] = useState<Brand[]>(() => storageService.getBrands());
  const [divisions, setDivisions] = useState<Division[]>(() => storageService.getDivisions());
  const [networkGroups, setNetworkGroups] = useState<NetworkGroup[]>(() => storageService.getNetworkGroups());
  const [categories, setCategories] = useState<string[]>(() => storageService.getCategories());
  const [activeLocationId, setActiveLocationId] = useState<string>(() => storageService.getActiveLocationId());
  const [operator, setOperator] = useState<string>(() => storageService.getOperator());
  
  // Expanded Restaurant & Purchases State
  const [recipes, setRecipes] = useState<TechnicalSheet[]>(() => purchaseStorageService.getRecipes());
  const [suppliers, setSuppliers] = useState<Supplier[]>(() => purchaseStorageService.getSuppliers());
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>(() => purchaseStorageService.getPurchaseOrders());
  const [quotations, setQuotations] = useState<QuotationItem[]>(() => purchaseStorageService.getQuotations());
  const [appUsers, setAppUsers] = useState<AppUser[]>(() => purchaseStorageService.getUsers());

  // Navigation: Sidebar Menu
  const [activeMenuId, setActiveMenuId] = useState<SidebarMenuId>('dashboard');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Legacy tab compatibility
  const [activeTab, setActiveTab] = useState<'inventory' | 'movements' | 'locations'>('inventory');
  const [isLowStockFilterActive, setIsLowStockFilterActive] = useState(false);
  const [isExpiringFilterActive, setIsExpiringFilterActive] = useState(false);

  // Modals
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [productToEdit, setProductToEdit] = useState<InventoryItem | null>(null);
  const [initialBarcodeForNew, setInitialBarcodeForNew] = useState('');

  // Store Management Modal
  const [isStoreModalOpen, setIsStoreModalOpen] = useState(false);
  const [storeToEdit, setStoreToEdit] = useState<WarehouseLocation | null>(null);
  const [storeToDelete, setStoreToDelete] = useState<WarehouseLocation | null>(null);

  // General In-App Confirmation Modal (replacing window.confirm/alert for iframe safety)
  const [genericConfirm, setGenericConfirm] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    detail?: string;
    confirmLabel?: string;
    cancelLabel?: string;
    variant?: 'danger' | 'warning' | 'info';
    onConfirm: () => void;
  } | null>(null);

  // Brand, Division, NetworkGroup Modals
  const [isBrandModalOpen, setIsBrandModalOpen] = useState(false);
  const [brandToEdit, setBrandToEdit] = useState<Brand | null>(null);

  const [isDivisionModalOpen, setIsDivisionModalOpen] = useState(false);
  const [divisionToEdit, setDivisionToEdit] = useState<Division | null>(null);

  const [isNetworkGroupModalOpen, setIsNetworkGroupModalOpen] = useState(false);
  const [networkGroupToEdit, setNetworkGroupToEdit] = useState<NetworkGroup | null>(null);

  const [isMovementModalOpen, setIsMovementModalOpen] = useState(false);
  const [movementTargetItem, setMovementTargetItem] = useState<InventoryItem | null>(null);

  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [detailItem, setDetailItem] = useState<InventoryItem | null>(null);

  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [printItem, setPrintItem] = useState<InventoryItem | null>(null);

  const [isAuditModalOpen, setIsAuditModalOpen] = useState(false);

  // Notification toast
  const [toast, setToast] = useState<{ id: number; message: string; type: 'success' | 'info' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    const id = Date.now();
    setToast({ id, message, type });
    setTimeout(() => {
      setToast(prev => (prev?.id === id ? null : prev));
    }, 3500);
  };

  // Sync with localStorage
  useEffect(() => {
    storageService.saveItems(items);
  }, [items]);

  useEffect(() => {
    storageService.saveMovements(movements);
  }, [movements]);

  useEffect(() => {
    storageService.setActiveLocationId(activeLocationId);
  }, [activeLocationId]);

  useEffect(() => {
    storageService.setOperator(operator);
  }, [operator]);

  // Sync purchases data with purchaseStorageService
  useEffect(() => {
    purchaseStorageService.saveRecipes(recipes);
  }, [recipes]);

  useEffect(() => {
    purchaseStorageService.saveSuppliers(suppliers);
  }, [suppliers]);

  useEffect(() => {
    purchaseStorageService.savePurchaseOrders(purchaseOrders);
  }, [purchaseOrders]);

  useEffect(() => {
    purchaseStorageService.saveQuotations(quotations);
  }, [quotations]);

  useEffect(() => {
    purchaseStorageService.saveUsers(appUsers);
  }, [appUsers]);

  // Active Operator Profile & Permissions
  const currentAppUser = useMemo(() => {
    return appUsers.find(u => u.name === operator) || appUsers[0];
  }, [appUsers, operator]);

  // Allowed locations for active operator
  const userAllowedLocations = useMemo(() => {
    if (!currentAppUser || !currentAppUser.allowedLocationIds || currentAppUser.allowedLocationIds.includes('loc-all') || currentAppUser.allowedLocationIds.length === 0) {
      return locations;
    }
    const filtered = locations.filter(loc => currentAppUser.allowedLocationIds?.includes(loc.id));
    return filtered.length > 0 ? filtered : locations;
  }, [locations, currentAppUser]);

  // Auto-switch activeLocationId if current location is not permitted for the operator
  useEffect(() => {
    if (userAllowedLocations.length > 0 && !userAllowedLocations.some(l => l.id === activeLocationId)) {
      setActiveLocationId(userAllowedLocations[0].id);
    }
  }, [userAllowedLocations, activeLocationId]);

  // Restaurant & Purchases Handlers
  const handleSaveRecipe = (newRecipe: TechnicalSheet) => {
    const isNew = !recipes.some(r => r.id === newRecipe.id);
    if (isNew && currentAppUser?.canCreate === false) {
      showToast(`Acesso restrito: O operador "${operator}" não possui permissão para cadastrar novas fichas técnicas.`, 'error');
      return;
    }
    if (!isNew && currentAppUser?.canEdit === false) {
      showToast(`Acesso restrito: O operador "${operator}" não possui permissão para editar fichas técnicas.`, 'error');
      return;
    }

    setRecipes(prev => {
      const idx = prev.findIndex(r => r.id === newRecipe.id);
      if (idx !== -1) {
        const copy = [...prev];
        copy[idx] = newRecipe;
        return copy;
      }
      return [newRecipe, ...prev];
    });
    showToast(`Ficha técnica "${newRecipe.name}" salva com sucesso!`);
  };

  const handleDeleteRecipe = (recipeId: string) => {
    if (currentAppUser?.canDelete === false) {
      showToast(`Acesso restrito: O operador "${operator}" não possui permissão para excluir fichas técnicas.`, 'error');
      return;
    }

    const rec = recipes.find(r => r.id === recipeId);
    setGenericConfirm({
      isOpen: true,
      title: 'Excluir Ficha Técnica',
      message: `Tem certeza que deseja excluir a ficha técnica "${rec?.name || 'selecionada'}"? Esta ação removerá a receita, os insumos associados e os cálculos de CMV.`,
      confirmLabel: 'Sim, Excluir Ficha Técnica',
      variant: 'danger',
      onConfirm: () => {
        setRecipes(prev => prev.filter(r => r.id !== recipeId));
        showToast('Ficha técnica excluída com sucesso!', 'info');
        setGenericConfirm(null);
      }
    });
  };

  const handleSaveSupplier = (newSupplier: Supplier) => {
    const isNew = !suppliers.some(s => s.id === newSupplier.id);
    if (isNew && currentAppUser?.canCreate === false) {
      showToast(`Acesso restrito: O operador "${operator}" não possui permissão para cadastrar fornecedores.`, 'error');
      return;
    }
    if (!isNew && currentAppUser?.canEdit === false) {
      showToast(`Acesso restrito: O operador "${operator}" não possui permissão para editar fornecedores.`, 'error');
      return;
    }

    setSuppliers(prev => {
      const idx = prev.findIndex(s => s.id === newSupplier.id);
      if (idx !== -1) {
        const copy = [...prev];
        copy[idx] = newSupplier;
        return copy;
      }
      return [newSupplier, ...prev];
    });
  };

  const handleDeleteSupplier = (supplierId: string) => {
    if (currentAppUser?.canDelete === false) {
      showToast(`Acesso restrito: O operador "${operator}" não possui permissão para excluir fornecedores.`, 'error');
      return;
    }

    const sup = suppliers.find(s => s.id === supplierId);
    setGenericConfirm({
      isOpen: true,
      title: 'Excluir Fornecedor',
      message: `Tem certeza que deseja excluir o cadastro do fornecedor "${sup?.tradeName || sup?.name || 'selecionado'}"? Esta ação não pode ser desfeita.`,
      confirmLabel: 'Sim, Excluir Fornecedor',
      variant: 'danger',
      onConfirm: () => {
        setSuppliers(prev => prev.filter(s => s.id !== supplierId));
        showToast('Fornecedor excluído com sucesso!', 'info');
        setGenericConfirm(null);
      }
    });
  };

  const handleSavePurchaseOrder = (orderToSave: PurchaseOrder) => {
    const isNew = !purchaseOrders.some(o => o.id === orderToSave.id);
    if (isNew && currentAppUser?.canCreate === false) {
      showToast(`Acesso restrito: O operador "${operator}" não possui permissão para emitir pedidos de compra.`, 'error');
      return;
    }
    if (!isNew && currentAppUser?.canEdit === false) {
      showToast(`Acesso restrito: O operador "${operator}" não possui permissão para editar pedidos de compra.`, 'error');
      return;
    }

    setPurchaseOrders(prev => {
      const idx = prev.findIndex(o => o.id === orderToSave.id);
      if (idx !== -1) {
        const copy = [...prev];
        copy[idx] = orderToSave;
        return copy;
      }
      return [orderToSave, ...prev];
    });
  };

  const handleDeletePurchaseOrder = (orderId: string) => {
    if (currentAppUser?.canDelete === false) {
      showToast(`Acesso restrito: O operador "${operator}" não possui permissão para excluir pedidos de compra.`, 'error');
      return;
    }

    const order = purchaseOrders.find(o => o.id === orderId);
    setGenericConfirm({
      isOpen: true,
      title: 'Excluir Pedido de Compra',
      message: `Tem certeza que deseja excluir o pedido de compra "${order?.orderNumber || 'selecionado'}" (${order?.supplierName}) no valor de R$ ${(order?.totalValue || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}? Esta ação não pode ser desfeita.`,
      confirmLabel: 'Sim, Excluir Pedido',
      variant: 'danger',
      onConfirm: () => {
        setPurchaseOrders(prev => prev.filter(o => o.id !== orderId));
        showToast('Pedido de compra excluído com sucesso!', 'info');
        setGenericConfirm(null);
      }
    });
  };

  const handleReceivePurchaseOrder = (order: PurchaseOrder) => {
    setGenericConfirm({
      isOpen: true,
      title: `Receber Pedido de Compra ${order.orderNumber}`,
      message: `Deseja confirmar o recebimento e dar entrada nos insumos na filial ${order.locationName}? Os saldos de estoque serão automaticamente atualizados.`,
      confirmLabel: 'Confirmar e Atualizar Estoque',
      variant: 'info',
      onConfirm: () => {
        // 1. Mark order as ENTREGUE
        const updatedOrders = purchaseOrders.map(o => o.id === order.id ? { ...o, status: 'ENTREGUE' as const } : o);
        setPurchaseOrders(updatedOrders);

        // 2. Update items and create entry movements
        const newMovements: StockMovement[] = [];
        let updatedItems = [...items];

        order.items.forEach(oi => {
          const itemIdx = updatedItems.findIndex(i => i.id === oi.itemId);
          if (itemIdx !== -1) {
            const currentItem = updatedItems[itemIdx];
            const prevLocQty = currentItem.stocks?.[order.locationId] || 0;
            const newLocQty = prevLocQty + oi.quantity;

            updatedItems[itemIdx] = {
              ...currentItem,
              stocks: {
                ...currentItem.stocks,
                [order.locationId]: newLocQty
              }
            };

            newMovements.push({
              id: `mov-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
              itemId: oi.itemId,
              itemName: oi.itemName,
              itemSku: currentItem.sku,
              type: 'ENTRADA',
              quantity: oi.quantity,
              previousStock: prevLocQty,
              newStock: newLocQty,
              reason: 'PURCHASE',
              locationId: order.locationId,
              locationName: order.locationName,
              operator: operator,
              timestamp: new Date().toISOString(),
              notes: `Recebimento de Pedido ${order.orderNumber} - Fornecedor: ${order.supplierName}`
            });
          }
        });

        setItems(updatedItems);
        setMovements(prev => [...newMovements, ...prev]);
        soundManager.playSuccess();
        showToast(`Recebimento do pedido ${order.orderNumber} concluído com sucesso!`);
        setGenericConfirm(null);
      }
    });
  };

  const handleApproveQuotation = (quotationId: string, supplierId: string) => {
    setQuotations(prev => prev.map(q => q.id === quotationId ? { ...q, selectedSupplierId: supplierId } : q));
  };

  const handleSaveAppUser = (newUser: AppUser) => {
    setAppUsers(prev => {
      const idx = prev.findIndex(u => u.id === newUser.id);
      if (idx !== -1) {
        const copy = [...prev];
        copy[idx] = newUser;
        return copy;
      }
      return [newUser, ...prev];
    });
  };

  const handleDeleteAppUser = (userId: string) => {
    if (currentAppUser?.canDelete === false) {
      showToast(`Acesso restrito: O operador "${operator}" não possui permissão para excluir usuários.`, 'error');
      return;
    }

    const usr = appUsers.find(u => u.id === userId);
    setGenericConfirm({
      isOpen: true,
      title: 'Excluir Usuário',
      message: `Tem certeza que deseja remover o usuário "${usr?.name || 'selecionado'}"? O acesso será revogado imediatamente.`,
      confirmLabel: 'Sim, Excluir Usuário',
      variant: 'danger',
      onConfirm: () => {
        setAppUsers(prev => prev.filter(u => u.id !== userId));
        showToast('Usuário excluído com sucesso!', 'info');
        setGenericConfirm(null);
      }
    });
  };

  // Global Keyboard Shortcuts (F2 for Scanner, and hardware USB barcode reader listener)
  const barcodeBufferRef = useRef<string>('');
  const lastKeyTimeRef = useRef<number>(0);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // F2 hotkey to toggle camera scanner
      if (e.key === 'F2') {
        e.preventDefault();
        setIsScannerOpen(prev => !prev);
        return;
      }

      // Check if user is typing in an input field
      const target = e.target as HTMLElement;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
        return;
      }

      // Hardware Barcode Scanner listener (USB/Bluetooth)
      const now = Date.now();
      if (now - lastKeyTimeRef.current > 100) {
        barcodeBufferRef.current = '';
      }
      lastKeyTimeRef.current = now;

      if (e.key === 'Enter') {
        const scannedCode = barcodeBufferRef.current.trim();
        if (scannedCode.length >= 4) {
          e.preventDefault();
          const found = items.find(
            i => i.barcode === scannedCode || i.sku.toLowerCase() === scannedCode.toLowerCase()
          );
          if (found) {
            soundManager.playSuccessBeep();
            setDetailItem(found);
            setIsDetailModalOpen(true);
            showToast(`Código ${scannedCode} detectado via leitor USB: ${found.name}`);
          } else {
            soundManager.playErrorBeep();
            setInitialBarcodeForNew(scannedCode);
            setProductToEdit(null);
            setIsProductModalOpen(true);
            showToast(`Código ${scannedCode} lido não está cadastrado. Abrindo cadastro.`, 'info');
          }
        }
        barcodeBufferRef.current = '';
      } else if (e.key.length === 1) {
        barcodeBufferRef.current += e.key;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [items]);

  // Category CRUD Handlers
  const handleAddCategory = (newCat: string) => {
    const updated = storageService.addCategory(newCat);
    setCategories(updated);
    showToast(`Categoria "${newCat}" adicionada.`);
  };

  const handleRenameCategory = (oldName: string, newName: string) => {
    const res = storageService.renameCategory(oldName, newName);
    setCategories(res.categories);
    setItems(res.items);
    showToast(`Categoria alterada para "${newName}". Insumos atualizados.`);
  };

  const handleDeleteCategory = (categoryToDelete: string, fallback = 'Outros') => {
    const res = storageService.deleteCategory(categoryToDelete, fallback);
    setCategories(res.categories);
    setItems(res.items);
    showToast(`Categoria "${categoryToDelete}" removida.`);
  };

  // Handle saving product (Create or Edit)
  const handleSaveProduct = (product: InventoryItem) => {
    const exists = items.some(i => i.id === product.id);
    if (!exists && currentAppUser?.canCreate === false) {
      showToast(`Acesso restrito: O operador "${operator}" não possui permissão para cadastrar novos insumos.`, 'error');
      return;
    }
    if (exists && currentAppUser?.canEdit === false) {
      showToast(`Acesso restrito: O operador "${operator}" não possui permissão para editar insumos.`, 'error');
      return;
    }

    setItems(prev => {
      let updated: InventoryItem[];
      if (exists) {
        updated = prev.map(i => i.id === product.id ? product : i);
      } else {
        updated = [product, ...prev];
      }
      storageService.saveItems(updated);
      return updated;
    });

    if (product.category && !categories.includes(product.category)) {
      const updatedCats = storageService.addCategory(product.category);
      setCategories(updatedCats);
    }

    soundManager.playSuccessBeep();
    showToast(`Insumo ${product.name} salvo com sucesso!`);
  };

  const handleDeleteProduct = (product: InventoryItem) => {
    if (currentAppUser?.canDelete === false) {
      showToast(`Acesso restrito: O operador "${operator}" não possui permissão para excluir insumos.`, 'error');
      return;
    }

    setGenericConfirm({
      isOpen: true,
      title: 'Excluir Insumo',
      message: `Tem certeza que deseja excluir o cadastro do insumo "${product.name}" (SKU: ${product.sku})? O item será removido do catálogo e do estoque.`,
      confirmLabel: 'Sim, Excluir Insumo',
      variant: 'danger',
      onConfirm: () => {
        setItems(prev => {
          const updated = prev.filter(i => i.id !== product.id);
          storageService.saveItems(updated);
          return updated;
        });
        showToast(`Insumo "${product.name}" excluído com sucesso!`, 'info');
        setIsProductModalOpen(false);
        setIsDetailModalOpen(false);
        setGenericConfirm(null);
      }
    });
  };

  // Handle Deleting a Stock Movement record
  const handleDeleteMovement = (movementId: string) => {
    if (currentAppUser?.canDelete === false) {
      showToast(`Acesso restrito: O operador "${operator}" não possui permissão para excluir movimentações.`, 'error');
      return;
    }

    const mov = movements.find(m => m.id === movementId);
    if (!mov) return;

    setGenericConfirm({
      isOpen: true,
      title: 'Excluir Movimentação de Estoque',
      message: `Tem certeza que deseja excluir o registro de movimentação de ${mov.type} do insumo "${mov.itemName}" (${Math.abs(mov.quantity)} un.)? O registro será removido e o saldo em estoque será estornado.`,
      confirmLabel: 'Sim, Excluir Movimentação',
      variant: 'danger',
      onConfirm: () => {
        // 1. Revert stock of item if item exists
        setItems(prevItems => {
          const item = prevItems.find(i => i.id === mov.itemId);
          if (!item) return prevItems;

          const newStocks = { ...item.stocks };
          const locId = mov.locationId || 'loc-cd-central';

          if (mov.type === 'ENTRADA') {
            const curr = newStocks[locId] ?? 0;
            newStocks[locId] = Math.max(0, curr - mov.quantity);
          } else if (mov.type === 'SAIDA') {
            const curr = newStocks[locId] ?? 0;
            newStocks[locId] = curr + mov.quantity;
          } else if (mov.type === 'AJUSTE') {
            if (mov.previousStock !== undefined) {
              newStocks[locId] = mov.previousStock;
            }
          } else if (mov.type === 'TRANSFERENCIA') {
            if (mov.fromLocationId && mov.toLocationId) {
              const fromCurr = newStocks[mov.fromLocationId] ?? 0;
              const toCurr = newStocks[mov.toLocationId] ?? 0;
              newStocks[mov.fromLocationId] = fromCurr + mov.quantity;
              newStocks[mov.toLocationId] = Math.max(0, toCurr - mov.quantity);
            }
          }

          const updated = prevItems.map(i => i.id === item.id ? { ...item, stocks: newStocks, updatedAt: new Date().toISOString() } : i);
          storageService.saveItems(updated);
          return updated;
        });

        // 2. Remove movement record
        setMovements(prev => {
          const updated = prev.filter(m => m.id !== movementId);
          storageService.saveMovements(updated);
          return updated;
        });

        showToast(`Movimentação de ${mov.type} excluída e saldo estornado com sucesso.`, 'info');
        setGenericConfirm(null);
      }
    });
  };

  // Handle Recording Stock Movements
  const handleSaveMovement = useCallback((movementData: {
    itemId: string;
    type: MovementType;
    quantity: number;
    locationId: string;
    fromLocationId?: string;
    toLocationId?: string;
    reason: string;
    documentNumber?: string;
    notes?: string;
    operator: string;
  }) => {
    setItems(prevItems => {
      const item = prevItems.find(i => i.id === movementData.itemId);
      if (!item) return prevItems;

      const newStocks = { ...item.stocks };
      const currentLocStock = newStocks[movementData.locationId] ?? 0;
      let previousStock = currentLocStock;
      let newStock = currentLocStock;

      if (movementData.type === 'ENTRADA') {
        newStock = currentLocStock + movementData.quantity;
        newStocks[movementData.locationId] = newStock;
      } else if (movementData.type === 'SAIDA') {
        newStock = Math.max(0, currentLocStock - movementData.quantity);
        newStocks[movementData.locationId] = newStock;
      } else if (movementData.type === 'AJUSTE') {
        newStock = currentLocStock + movementData.quantity;
        newStocks[movementData.locationId] = newStock;
      } else if (movementData.type === 'TRANSFERENCIA' && movementData.fromLocationId && movementData.toLocationId) {
        const fromStock = newStocks[movementData.fromLocationId] ?? 0;
        const toStock = newStocks[movementData.toLocationId] ?? 0;
        newStocks[movementData.fromLocationId] = Math.max(0, fromStock - movementData.quantity);
        newStocks[movementData.toLocationId] = toStock + movementData.quantity;
        previousStock = fromStock;
        newStock = newStocks[movementData.toLocationId];
      }

      // Record movement ledger entry
      const movementRecord: StockMovement = {
        id: `mov-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        timestamp: new Date().toISOString(),
        itemId: item.id,
        itemSku: item.sku,
        itemName: item.name,
        type: movementData.type,
        quantity: movementData.quantity,
        locationId: movementData.locationId,
        fromLocationId: movementData.fromLocationId,
        toLocationId: movementData.toLocationId,
        previousStock,
        newStock,
        reason: movementData.reason,
        operator: movementData.operator,
        documentNumber: movementData.documentNumber,
        notes: movementData.notes,
      };

      setMovements(prevMovs => [movementRecord, ...prevMovs]);

      return prevItems.map(i => i.id === item.id ? { ...item, stocks: newStocks, updatedAt: new Date().toISOString() } : i);
    });

    showToast(`Movimento registrado: ${movementData.type} (${movementData.quantity} un.)`);
  }, []);

  // Quick Movement (+1 / -1 from scanner or table)
  const handleQuickMovement = (itemId: string, type: 'ENTRADA' | 'SAIDA', quantity: number, notes?: string) => {
    const locId = activeLocationId === 'loc-all' 
      ? (locations.find(l => l.id !== 'loc-all')?.id || 'loc-cd-central') 
      : activeLocationId;

    handleSaveMovement({
      itemId,
      type,
      quantity,
      locationId: locId,
      reason: notes || (type === 'ENTRADA' ? 'Entrada rápida via leitor' : 'Baixa rápida via leitor'),
      operator,
    });
  };

  // Commit audit balance adjustments
  const handleApplyAuditAdjustments = (adjustments: { itemId: string; locationId: string; newQuantity: number; reason: string }[]) => {
    adjustments.forEach(adj => {
      const item = items.find(i => i.id === adj.itemId);
      if (item) {
        const current = item.stocks[adj.locationId] ?? 0;
        const diff = adj.newQuantity - current;
        handleSaveMovement({
          itemId: adj.itemId,
          type: 'AJUSTE',
          quantity: diff,
          locationId: adj.locationId,
          reason: adj.reason,
          operator,
        });
      }
    });
    showToast(`${adjustments.length} ajustes de estoque aplicados com sucesso.`);
  };

  // Prompt to change operator
  const handleChangeOperator = () => {
    const next = prompt('Nome do Operador / Estoquista:', operator);
    if (next && next.trim()) {
      setOperator(next.trim());
      showToast(`Operador alterado para ${next.trim()}`, 'info');
    }
  };

  // Store management handlers
  const handleOpenNewStore = () => {
    setStoreToEdit(null);
    setIsStoreModalOpen(true);
  };

  const handleEditStore = (store: WarehouseLocation) => {
    setStoreToEdit(store);
    setIsStoreModalOpen(true);
  };

  const handleSaveStore = (savedStore: WarehouseLocation) => {
    setLocations(prevLocations => {
      const exists = prevLocations.some(l => l.id === savedStore.id);
      let updated: WarehouseLocation[];
      if (exists) {
        updated = prevLocations.map(l => l.id === savedStore.id ? savedStore : l);
      } else {
        updated = [...prevLocations, savedStore];
        // Ensure every existing item has an initial stock entry for this new store
        setItems(prevItems => prevItems.map(item => ({
          ...item,
          stocks: {
            ...item.stocks,
            [savedStore.id]: item.stocks[savedStore.id] ?? 0,
          }
        })));
      }
      storageService.saveLocations(updated);
      return updated;
    });

    showToast(
      storeToEdit 
        ? `Loja "${savedStore.name}" atualizada com sucesso.` 
        : `Nova loja "${savedStore.name}" cadastrada no sistema.`
    );
  };

  const handleToggleStoreStatus = (storeId: string) => {
    if (storeId === 'loc-all') return;
    setLocations(prevLocations => {
      const updated = prevLocations.map(l => {
        if (l.id === storeId) {
          const nextStatus: 'ATIVA' | 'INATIVA' = l.status === 'ATIVA' ? 'INATIVA' : 'ATIVA';
          showToast(`Loja ${l.name} alterada para ${nextStatus}.`, nextStatus === 'ATIVA' ? 'success' : 'info');
          return { ...l, status: nextStatus };
        }
        return l;
      });
      storageService.saveLocations(updated);
      return updated;
    });
  };

  // Delete Store Handlers (Uses dedicated in-app modal instead of blocked window.confirm/alert)
  const handleDeleteStore = (storeId: string) => {
    const store = locations.find(l => l.id === storeId);
    if (!store) return;
    setStoreToDelete(store);
  };

  const handleExecuteDeleteStore = (storeId: string) => {
    const store = locations.find(l => l.id === storeId);
    if (!store || store.id === 'loc-all' || store.isPrimary) return;

    // 1. Remove store from locations
    setLocations(prev => {
      const updated = prev.filter(l => l.id !== storeId);
      storageService.saveLocations(updated);
      return updated;
    });

    // 2. Clean up item stocks linked to this storeId
    setItems(prev => {
      const updated = prev.map(item => {
        if (item.stocks && item.stocks[storeId] !== undefined) {
          const newStocks = { ...item.stocks };
          delete newStocks[storeId];
          return { ...item, stocks: newStocks };
        }
        return item;
      });
      storageService.saveItems(updated);
      return updated;
    });

    // 3. Revert active location to consolidated if deleted store was active
    if (activeLocationId === storeId) {
      setActiveLocationId('loc-all');
      storageService.setActiveLocationId('loc-all');
    }

    showToast(`Filial "${store.name}" excluída com sucesso.`, 'info');
    setStoreToDelete(null);
  };

  // Brand CRUD Handlers
  const handleOpenNewBrand = () => {
    setBrandToEdit(null);
    setIsBrandModalOpen(true);
  };

  const handleEditBrand = (brand: Brand) => {
    setBrandToEdit(brand);
    setIsBrandModalOpen(true);
  };

  const handleSaveBrand = (brandData: Brand, oldName?: string) => {
    if (brandToEdit) {
      storageService.updateBrand(brandToEdit.id, brandData);
      // If brand name changed, cascade update to stores
      if (oldName && oldName !== brandData.name) {
        setLocations(prev => {
          const updated = prev.map(loc => loc.brand === oldName ? { ...loc, brand: brandData.name } : loc);
          storageService.saveLocations(updated);
          return updated;
        });
      }
      showToast(`Marca "${brandData.name}" atualizada com sucesso.`);
    } else {
      storageService.addBrand(brandData);
      showToast(`Marca "${brandData.name}" cadastrada com sucesso.`);
    }
    setBrands(storageService.getBrands());
    setIsBrandModalOpen(false);
  };

  const handleDeleteBrand = (brandId: string) => {
    const brand = brands.find(b => b.id === brandId);
    if (!brand) return;
    const linkedStores = locations.filter(l => l.brand === brand.name && l.id !== 'loc-all');
    
    setGenericConfirm({
      isOpen: true,
      title: 'Excluir Marca',
      message: linkedStores.length > 0
        ? `A marca "${brand.name}" está associada a ${linkedStores.length} filial(is). Deseja realmente excluí-la do catálogo?`
        : `Deseja excluir a marca "${brand.name}" do catálogo de marcas?`,
      detail: linkedStores.length > 0 
        ? `Lojas afetadas: ${linkedStores.map(s => s.name).join(', ')}` 
        : undefined,
      variant: 'danger',
      confirmLabel: 'Sim, Excluir Marca',
      onConfirm: () => {
        storageService.deleteBrand(brandId);
        setBrands(storageService.getBrands());
        showToast(`Marca "${brand.name}" removida.`, 'info');
        setGenericConfirm(null);
      },
    });
  };

  // Division CRUD Handlers
  const handleOpenNewDivision = () => {
    setDivisionToEdit(null);
    setIsDivisionModalOpen(true);
  };

  const handleEditDivision = (division: Division) => {
    setDivisionToEdit(division);
    setIsDivisionModalOpen(true);
  };

  const handleSaveDivision = (divData: Division, oldName?: string) => {
    if (divisionToEdit) {
      storageService.updateDivision(divisionToEdit.id, divData);
      if (oldName && oldName !== divData.name) {
        setLocations(prev => {
          const updated = prev.map(loc => loc.division === oldName ? { ...loc, division: divData.name } : loc);
          storageService.saveLocations(updated);
          return updated;
        });
      }
      showToast(`Divisão "${divData.name}" atualizada com sucesso.`);
    } else {
      storageService.addDivision(divData);
      showToast(`Divisão "${divData.name}" cadastrada com sucesso.`);
    }
    setDivisions(storageService.getDivisions());
    setIsDivisionModalOpen(false);
  };

  const handleDeleteDivision = (divisionId: string) => {
    const division = divisions.find(d => d.id === divisionId);
    if (!division) return;
    const linkedStores = locations.filter(l => l.division === division.name && l.id !== 'loc-all');

    setGenericConfirm({
      isOpen: true,
      title: 'Excluir Divisão (Praça)',
      message: linkedStores.length > 0
        ? `A divisão "${division.name}" possui ${linkedStores.length} loja(s) vinculada(s). Deseja realmente excluí-la?`
        : `Deseja excluir a divisão "${division.name}"?`,
      detail: linkedStores.length > 0 
        ? `Lojas vinculadas: ${linkedStores.map(s => s.name).join(', ')}` 
        : undefined,
      variant: 'danger',
      confirmLabel: 'Sim, Excluir Divisão',
      onConfirm: () => {
        storageService.deleteDivision(divisionId);
        setDivisions(storageService.getDivisions());
        showToast(`Divisão "${division.name}" removida.`, 'info');
        setGenericConfirm(null);
      },
    });
  };

  // Network Group CRUD Handlers
  const handleOpenNewGroup = () => {
    setNetworkGroupToEdit(null);
    setIsNetworkGroupModalOpen(true);
  };

  const handleEditGroup = (group: NetworkGroup) => {
    setNetworkGroupToEdit(group);
    setIsNetworkGroupModalOpen(true);
  };

  const handleSaveGroup = (groupData: NetworkGroup, oldName?: string) => {
    if (networkGroupToEdit) {
      storageService.updateNetworkGroup(networkGroupToEdit.id, groupData);
      if (oldName && oldName !== groupData.name) {
        setLocations(prev => {
          const updated = prev.map(loc => loc.networkGroup === oldName ? { ...loc, networkGroup: groupData.name } : loc);
          storageService.saveLocations(updated);
          return updated;
        });
      }
      showToast(`Grupo de rede "${groupData.name}" atualizado com sucesso.`);
    } else {
      storageService.addNetworkGroup(groupData);
      showToast(`Grupo de rede "${groupData.name}" cadastrado com sucesso.`);
    }
    setNetworkGroups(storageService.getNetworkGroups());
    setIsNetworkGroupModalOpen(false);
  };

  const handleDeleteGroup = (groupId: string) => {
    const group = networkGroups.find(g => g.id === groupId);
    if (!group) return;
    const linkedStores = locations.filter(l => l.networkGroup === group.name && l.id !== 'loc-all');

    setGenericConfirm({
      isOpen: true,
      title: 'Excluir Grupo de Rede',
      message: linkedStores.length > 0
        ? `O grupo "${group.name}" está vinculado a ${linkedStores.length} loja(s). Deseja realmente excluí-lo?`
        : `Deseja excluir o grupo de rede "${group.name}"?`,
      detail: linkedStores.length > 0 
        ? `Lojas vinculadas: ${linkedStores.map(s => s.name).join(', ')}` 
        : undefined,
      variant: 'danger',
      confirmLabel: 'Sim, Excluir Grupo',
      onConfirm: () => {
        storageService.deleteNetworkGroup(groupId);
        setNetworkGroups(storageService.getNetworkGroups());
        showToast(`Grupo "${group.name}" removido.`, 'info');
        setGenericConfirm(null);
      },
    });
  };

  // Reset to default dataset
  const handleResetData = () => {
    setGenericConfirm({
      isOpen: true,
      title: 'Restaurar Dados de Demonstração',
      message: 'Deseja restaurar os dados originais de demonstração da Rede Stock Flow? Todos os itens, movimentações, filiais, marcas e divisões serão resetados para o padrão.',
      variant: 'warning',
      confirmLabel: 'Sim, Restaurar Demonstração',
      onConfirm: () => {
        storageService.resetToDefault();
        setItems(storageService.getItems());
        setMovements(storageService.getMovements());
        setLocations(storageService.getLocations());
        setBrands(storageService.getBrands());
        setDivisions(storageService.getDivisions());
        setNetworkGroups(storageService.getNetworkGroups());
        setCategories(storageService.getCategories());
        setActiveLocationId('loc-all');
        showToast('Dados de demonstração restaurados.', 'info');
        setGenericConfirm(null);
      },
    });
  };

  // Export CSV
  const handleExportInventoryCsv = () => {
    storageService.exportItemsToCsv(items, locations);
    showToast('Planilha de inventário exportada.');
  };

  const handleExportMovementsCsv = () => {
    storageService.exportMovementsToCsv(movements, locations);
    showToast('Planilha de movimentações exportada.');
  };

  // Real-time Badge Counts
  const lowStockCount = items.filter(item => {
    const stock = activeLocationId === 'loc-all'
      ? Object.values(item.stocks || {}).reduce((acc: number, q: number) => acc + (q || 0), 0)
      : item.stocks?.[activeLocationId] || 0;
    return stock <= item.minStock;
  }).length;

  const criticalItemsCount = lowStockCount;

  const activePurchaseOrdersCount = purchaseOrders.filter(
    po => po.status === 'APROVADO' || po.status === 'ENVIADO'
  ).length;

  return (
    <div className="h-screen h-[100dvh] bg-[#f4f6f5] flex flex-col text-slate-900 font-sans selection:bg-[#00b074] selection:text-white overflow-hidden">
      
      {/* Mobile-only header (desktop has zero top header, everything in Sidebar) */}
      <div className="lg:hidden shrink-0 bg-white text-slate-900 px-4 py-2.5 flex items-center justify-between border-b border-[#e8ecea] sticky top-0 z-20 shadow-2xs">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIsMobileSidebarOpen(true)}
            className="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Abrir menu lateral"
            title="Abrir Menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <span className="font-bold text-sm text-slate-900 tracking-tight">Stock<span className="text-[#00b074]">Flow</span></span>
            <span className="text-[10px] bg-[#e8f6f0] text-[#006950] border border-[#c1e8d6] px-1.5 py-0.5 rounded font-medium">
              {locations.find(l => l.id === activeLocationId)?.name || 'Multiempresa'}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsScannerOpen(true)}
          className="p-2 bg-[#00b074] hover:bg-[#009b66] text-white rounded-xl shadow-2xs transition-colors cursor-pointer"
          title="Escanear Código de Barras"
        >
          <Barcode className="w-4 h-4" />
        </button>
      </div>

      {/* Main App Layout: Sidebar + Active View */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        
        {/* Left Sidebar Menu with all system controls & navigation */}
        <Sidebar
          activeMenuId={activeMenuId}
          onSelectMenu={(menuId) => {
            setActiveMenuId(menuId);
            setIsMobileSidebarOpen(false);
          }}
          badges={{
            inventory: lowStockCount > 0 ? lowStockCount : undefined,
            purchaseOrders: activePurchaseOrdersCount > 0 ? activePurchaseOrdersCount : undefined,
            weeklyOrder: criticalItemsCount > 0 ? criticalItemsCount : undefined,
          }}
          locations={userAllowedLocations}
          activeLocationId={activeLocationId}
          onSelectLocation={setActiveLocationId}
          onOpenScanner={() => setIsScannerOpen(true)}
          onOpenNewProduct={() => {
            setProductToEdit(null);
            setInitialBarcodeForNew('');
            setIsProductModalOpen(true);
          }}
          onOpenMovement={() => {
            setMovementTargetItem(null);
            setIsMovementModalOpen(true);
          }}
          onOpenAudit={() => setIsAuditModalOpen(true)}
          onExportCsv={handleExportInventoryCsv}
          onResetData={handleResetData}
          operatorName={operator}
          onChangeOperator={handleChangeOperator}
          isMobileOpen={isMobileSidebarOpen}
          onCloseMobile={() => setIsMobileSidebarOpen(false)}
        />

        {/* Center Content Workspace */}
        <main className="flex-1 min-w-0 h-full overflow-y-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
          
          {/* 1. Dashboard / Visão Geral */}
          {activeMenuId === 'dashboard' && (
            <DashboardView
              items={items}
              movements={movements}
              locations={userAllowedLocations}
              activeLocationId={activeLocationId}
              onSelectLocation={setActiveLocationId}
              recipes={recipes}
              purchaseOrders={purchaseOrders}
              onNavigate={(target) => setActiveMenuId(target as SidebarMenuId)}
              onQuickMovement={handleQuickMovement}
              onSelectProduct={(item) => {
                setDetailItem(item);
                setIsDetailModalOpen(true);
              }}
              onOpenScanner={() => setIsScannerOpen(true)}
              onOpenNewProduct={() => {
                setProductToEdit(null);
                setInitialBarcodeForNew('');
                setIsProductModalOpen(true);
              }}
              onOpenMovement={() => {
                setMovementTargetItem(null);
                setIsMovementModalOpen(true);
              }}
              onDeleteMovement={handleDeleteMovement}
            />
          )}

          {/* 2. Estoque Atual (Inventory View) */}
          {activeMenuId === 'inventory' && (
            <div className="space-y-6">
              <StockStats
                items={items}
                movements={movements}
                activeLocationId={activeLocationId}
                locations={userAllowedLocations}
                onFilterLowStock={() => setIsLowStockFilterActive(prev => !prev)}
                isLowStockFilterActive={isLowStockFilterActive}
                onFilterExpiring={() => setIsExpiringFilterActive(prev => !prev)}
                isExpiringFilterActive={isExpiringFilterActive}
              />

              <ProductList
                items={items}
                locations={userAllowedLocations}
                activeLocationId={activeLocationId}
                isLowStockOnly={isLowStockFilterActive}
                onClearLowStockFilter={() => setIsLowStockFilterActive(false)}
                isExpiringOnly={isExpiringFilterActive}
                onClearExpiringFilter={() => setIsExpiringFilterActive(false)}
                onSelectProduct={(item) => {
                  setDetailItem(item);
                  setIsDetailModalOpen(true);
                }}
                onQuickMovement={handleQuickMovement}
                onPrintBarcode={(item) => {
                  setPrintItem(item);
                  setIsPrintModalOpen(true);
                }}
                onEditProduct={(item) => {
                  setProductToEdit(item);
                  setInitialBarcodeForNew('');
                  setIsProductModalOpen(true);
                }}
                onDeleteProduct={handleDeleteProduct}
              />
            </div>
          )}

          {/* 3. Movimentações (Movements Ledger) */}
          {activeMenuId === 'movements' && (
            <div className="space-y-6">
              <StockStats
                items={items}
                movements={movements}
                activeLocationId={activeLocationId}
                locations={userAllowedLocations}
                onFilterLowStock={() => setIsLowStockFilterActive(prev => !prev)}
                isLowStockFilterActive={isLowStockFilterActive}
                onFilterExpiring={() => setIsExpiringFilterActive(prev => !prev)}
                isExpiringFilterActive={isExpiringFilterActive}
              />

              <MovementsLedger
                movements={movements}
                locations={userAllowedLocations}
                activeLocationId={activeLocationId}
                onExportCsv={handleExportMovementsCsv}
                onDeleteMovement={handleDeleteMovement}
              />
            </div>
          )}

          {/* 3.1 Nova Aba: Relatórios (Gamer / Deck Arcade) */}
          {(activeMenuId === 'reports' || (activeMenuId as string) === 'relatorios') && (
            <ReportsGameView
              items={items}
              movements={movements}
              locations={userAllowedLocations}
              activeLocationId={activeLocationId}
              onSelectLocation={setActiveLocationId}
              recipes={recipes}
              purchaseOrders={purchaseOrders}
              quotations={quotations}
              operator={operator}
              onNavigate={(target) => setActiveMenuId(target as SidebarMenuId)}
              showToast={showToast}
            />
          )}

          {/* 4. Compras: Ficha Técnica */}
          {activeMenuId === 'recipes' && (
            <TechnicalSheetView
              recipes={recipes}
              items={items}
              onSaveRecipe={handleSaveRecipe}
              onDeleteRecipe={handleDeleteRecipe}
            />
          )}

          {/* 5. Compras: Pedido Semanal - Restaurantes */}
          {activeMenuId === 'weekly-order' && (
            <WeeklyOrderView
              items={items}
              locations={userAllowedLocations}
              activeLocationId={activeLocationId}
              suppliers={suppliers}
              onGeneratePurchaseOrder={(newPo) => {
                handleSavePurchaseOrder(newPo);
                setActiveMenuId('purchase-orders');
              }}
              showToast={showToast}
            />
          )}

          {/* 6. Compras: Cotação */}
          {activeMenuId === 'quotations' && (
            <QuotationView
              quotations={quotations}
              suppliers={suppliers}
              onApproveQuotation={handleApproveQuotation}
              showToast={showToast}
            />
          )}

          {/* 7. Compras: Pedidos de Compra */}
          {activeMenuId === 'purchase-orders' && (
            <PurchaseOrdersView
              orders={purchaseOrders}
              suppliers={suppliers}
              locations={userAllowedLocations}
              items={items}
              onSaveOrder={handleSavePurchaseOrder}
              onDeleteOrder={handleDeletePurchaseOrder}
              onReceiveOrder={handleReceivePurchaseOrder}
              showToast={showToast}
            />
          )}

          {/* 8. Cadastros: Filiais & Empresas */}
          {activeMenuId === 'stores' && (
            <StoresManagement
              locations={locations}
              items={items}
              brands={brands}
              divisions={divisions}
              networkGroups={networkGroups}
              activeLocationId={activeLocationId}
              onSelectLocation={(locId) => {
                setActiveLocationId(locId);
                setActiveMenuId('inventory');
                showToast(`Filial selecionada para operações de estoque.`);
              }}
              onOpenNewStore={handleOpenNewStore}
              onEditStore={handleEditStore}
              onToggleStatus={handleToggleStoreStatus}
              onDeleteStore={handleDeleteStore}
              onOpenNewBrand={handleOpenNewBrand}
              onEditBrand={handleEditBrand}
              onDeleteBrand={handleDeleteBrand}
              onOpenNewDivision={handleOpenNewDivision}
              onEditDivision={handleEditDivision}
              onDeleteDivision={handleDeleteDivision}
              onOpenNewGroup={handleOpenNewGroup}
              onEditGroup={handleEditGroup}
              onDeleteGroup={handleDeleteGroup}
            />
          )}

          {/* 9. Cadastros: Insumos */}
          {activeMenuId === 'products' && (
            <ProductsCatalogView
              items={items}
              locations={locations}
              activeLocationId={activeLocationId}
              categories={categories}
              onAddCategory={handleAddCategory}
              onRenameCategory={handleRenameCategory}
              onDeleteCategory={handleDeleteCategory}
              onOpenNewProduct={() => {
                setProductToEdit(null);
                setInitialBarcodeForNew('');
                setIsProductModalOpen(true);
              }}
              onEditProduct={(item) => {
                setProductToEdit(item);
                setInitialBarcodeForNew('');
                setIsProductModalOpen(true);
              }}
              onPrintBarcode={(item) => {
                setPrintItem(item);
                setIsPrintModalOpen(true);
              }}
              onSelectProduct={(item) => {
                setDetailItem(item);
                setIsDetailModalOpen(true);
              }}
              onDeleteProduct={handleDeleteProduct}
            />
          )}

          {/* 10. Cadastros: Fornecedores */}
          {activeMenuId === 'suppliers' && (
            <SuppliersView
              suppliers={suppliers}
              onSaveSupplier={handleSaveSupplier}
              onDeleteSupplier={handleDeleteSupplier}
              showToast={showToast}
            />
          )}

          {/* 11. Cadastros: Usuários & Operadores */}
          {activeMenuId === 'users' && (
            <UsersView
              users={appUsers}
              locations={locations}
              currentOperator={operator}
              onSelectOperator={(name) => {
                setOperator(name);
              }}
              onSaveUser={handleSaveAppUser}
              onDeleteUser={handleDeleteAppUser}
              showToast={showToast}
            />
          )}

        </main>
      </div>

      {/* Footer System Info */}
      <footer className="bg-white border-t border-slate-200 mt-12 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Rede Stock Flow v2.4 • Sistema Operacional de Gestão & Leitura Barcode</span>
          </div>
          <div className="flex items-center gap-4 text-[11px] font-mono">
            <span>Sincronização: LocalStorage Real-Time</span>
            <span>•</span>
            <span>Operador: {operator}</span>
          </div>
        </div>
      </footer>

      {/* Scanner Modal (Camera & Batch & Manual) */}
      <ScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        items={items}
        locations={locations}
        activeLocationId={activeLocationId}
        onQuickMovement={handleQuickMovement}
        onAddNewWithBarcode={(code) => {
          setInitialBarcodeForNew(code);
          setProductToEdit(null);
          setIsProductModalOpen(true);
        }}
        onSelectItem={(item) => {
          setDetailItem(item);
          setIsDetailModalOpen(true);
        }}
      />

      {/* Product Create / Edit Modal */}
      <ProductModal
        isOpen={isProductModalOpen}
        onClose={() => setIsProductModalOpen(false)}
        productToEdit={productToEdit}
        initialBarcode={initialBarcodeForNew}
        locations={locations}
        categories={categories}
        onAddCategory={handleAddCategory}
        onSaveProduct={handleSaveProduct}
        onDeleteProduct={handleDeleteProduct}
      />

      {/* Movement Modal */}
      <MovementModal
        isOpen={isMovementModalOpen}
        onClose={() => setIsMovementModalOpen(false)}
        items={items}
        locations={locations}
        selectedItem={movementTargetItem}
        activeLocationId={activeLocationId}
        onSaveMovement={handleSaveMovement}
      />

      {/* Product Detail Modal */}
      <ProductDetailModal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        item={detailItem}
        locations={locations}
        movements={movements}
        onOpenMovement={(item) => {
          setMovementTargetItem(item);
          setIsMovementModalOpen(true);
        }}
        onPrintBarcode={(item) => {
          setPrintItem(item);
          setIsPrintModalOpen(true);
        }}
        onEditProduct={(item) => {
          setProductToEdit(item);
          setIsProductModalOpen(true);
        }}
        onDeleteProduct={handleDeleteProduct}
        onDeleteMovement={handleDeleteMovement}
      />

      {/* Barcode Print Label Modal */}
      <BarcodePrintModal
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        item={printItem}
      />

      {/* Batch Audit Modal */}
      <BatchAuditModal
        isOpen={isAuditModalOpen}
        onClose={() => setIsAuditModalOpen(false)}
        items={items}
        locations={locations}
        activeLocationId={activeLocationId}
        onApplyAuditAdjustments={handleApplyAuditAdjustments}
      />

      {/* Store / Multi-company Management Modal */}
      <StoreModal
        isOpen={isStoreModalOpen}
        onClose={() => setIsStoreModalOpen(false)}
        storeToEdit={storeToEdit}
        existingStores={locations}
        brands={brands}
        divisions={divisions}
        networkGroups={networkGroups}
        onSaveStore={handleSaveStore}
        onOpenNewBrand={handleOpenNewBrand}
        onOpenNewDivision={handleOpenNewDivision}
        onOpenNewGroup={handleOpenNewGroup}
      />

      {/* Brand Management Modal */}
      <BrandModal
        isOpen={isBrandModalOpen}
        onClose={() => setIsBrandModalOpen(false)}
        brandToEdit={brandToEdit}
        onSaveBrand={handleSaveBrand}
      />

      {/* Division (City) Management Modal */}
      <DivisionModal
        isOpen={isDivisionModalOpen}
        onClose={() => setIsDivisionModalOpen(false)}
        divisionToEdit={divisionToEdit}
        onSaveDivision={handleSaveDivision}
      />

      {/* Network Group Management Modal */}
      <NetworkGroupModal
        isOpen={isNetworkGroupModalOpen}
        onClose={() => setIsNetworkGroupModalOpen(false)}
        groupToEdit={networkGroupToEdit}
        onSaveGroup={handleSaveGroup}
      />

      {/* Dedicated Store Deletion Confirmation Modal */}
      <ConfirmDeleteStoreModal
        isOpen={Boolean(storeToDelete)}
        onClose={() => setStoreToDelete(null)}
        store={storeToDelete}
        items={items}
        onConfirmDelete={handleExecuteDeleteStore}
      />

      {/* General In-App Confirmation Modal */}
      {genericConfirm && (
        <ConfirmModal
          isOpen={genericConfirm.isOpen}
          onClose={() => setGenericConfirm(null)}
          title={genericConfirm.title}
          message={genericConfirm.message}
          detail={genericConfirm.detail}
          variant={genericConfirm.variant}
          confirmLabel={genericConfirm.confirmLabel}
          onConfirm={genericConfirm.onConfirm}
        />
      )}

      {/* Notification Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 animate-bounce">
          <div className={`flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-xl text-xs font-semibold border ${
            toast.type === 'success' 
              ? 'bg-slate-900 text-white border-slate-700' 
              : toast.type === 'info'
              ? 'bg-blue-900 text-white border-blue-700'
              : 'bg-rose-900 text-white border-rose-700'
          }`}>
            {toast.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}

    </div>
  );
}
