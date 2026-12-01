export type MovementType = 'ENTRADA' | 'SAIDA' | 'AJUSTE' | 'TRANSFERENCIA';

export type RestaurantItemType = 'INSUMO' | 'BEBIDA_REVENDA' | 'SOBREMESA' | 'DESCARTAVEL' | 'LIMPEZA';

export type StorageCondition = 'CONGELADO' | 'REFRIGERADO' | 'SECO';

export interface LocationStock {
  locationId: string;
  quantity: number;
}

export interface InventoryItem {
  id: string;
  sku: string;
  barcode: string;
  name: string;
  category: string;
  unit: string; // KG, G, L, ML, UN, CX, PCT, GF, LT, BD
  itemType?: RestaurantItemType;
  storageCondition?: StorageCondition;
  expirationDate?: string; // Data de validade (YYYY-MM-DD)
  batchNumber?: string; // Lote sanitário
  costPrice: number;
  salePrice: number;
  minStock: number;
  maxStock: number;
  stocks: Record<string, number>; // locationId -> quantity
  supplier: string;
  shelfLocation?: string; // Setor/Prateleira/Gaveta: e.g. Câmara 01 - Prateleira B
  description?: string;
  imageUrl?: string;
  updatedAt: string;
}

export interface StockMovement {
  id: string;
  timestamp: string;
  itemId: string;
  itemSku: string;
  itemName: string;
  type: MovementType;
  quantity: number;
  fromLocationId?: string;
  toLocationId?: string;
  locationId: string;
  locationName?: string;
  previousStock: number;
  newStock: number;
  reason: string;
  operator: string;
  documentNumber?: string;
  notes?: string;
}

export interface WarehouseLocation {
  id: string;
  name: string;
  code: string;
  cnpj?: string;
  brand: string; // Marca (ex: "Steakhouse Prime", "Trattoria Pasta", etc.)
  division: string; // Divisão (Cidades), ex: "São Paulo - SP", "Rio de Janeiro - RJ"
  networkGroup: string; // Grupo de Redes, ex: "Holding Gastronômica Alpha", "Rede Brasil Foods"
  status: 'ATIVA' | 'INATIVA'; // Status: ativa ou inativa
  businessShare: number; // Participação no negócio (em percentual) % (0 a 100)
  type?: 'CAMARA_FRIA' | 'FREEZER' | 'DESPENSA' | 'COZINHA' | 'BAR' | 'GERAL' | 'LOJA' | 'CD';
  address: string;
  manager?: string;
  phone?: string;
  isPrimary?: boolean;
}

export interface ScannedBatchItem {
  barcode: string;
  item?: InventoryItem;
  quantity: number;
  timestamp: number;
}

export interface AuditRecord {
  id: string;
  locationId: string;
  date: string;
  operator: string;
  status: 'EM_ANDAMENTO' | 'CONCLUIDO';
  items: {
    itemId: string;
    systemStock: number;
    countedStock: number;
    divergence: number;
  }[];
}

export interface Brand {
  id: string;
  name: string;
  segment?: string;
  color?: string;
  description?: string;
  createdAt?: string;
}

export interface Division {
  id: string;
  name: string;
  city?: string;
  state?: string;
  region?: string;
  notes?: string;
}

export interface NetworkGroup {
  id: string;
  name: string;
  holdingCnpj?: string;
  legalRepresentative?: string;
  description?: string;
}
