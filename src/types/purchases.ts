export interface RecipeIngredient {
  itemId: string;
  itemName: string;
  unit: string;
  quantity: number;
  unitCost: number;
  totalCost: number;
}

export interface TechnicalSheet {
  id: string;
  name: string;
  category: 'Pratos Principais' | 'Entradas & Petiscos' | 'Sobremesas' | 'Bebidas & Drinks' | 'Molhos & Bases';
  yieldServings: number; // Rendimento em porções
  prepTimeMinutes: number;
  sellingPrice: number;
  ingredients: RecipeIngredient[];
  instructions?: string;
  allergens?: string[];
  imageUrl?: string;
  createdAt: string;
}

export interface Supplier {
  id: string;
  name: string;
  tradeName: string; // Nome fantasia
  cnpj: string;
  category: string;
  contactName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  paymentTerms: string; // ex: Boleto 28 dias
  deliveryLeadTimeDays: number; // Dias para entrega
  rating: number; // 1 a 5
  status: 'ATIVO' | 'INATIVO';
}

export interface PurchaseOrderItem {
  itemId: string;
  itemName: string;
  unit: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface PurchaseOrder {
  id: string;
  orderNumber: string;
  supplierId: string;
  supplierName: string;
  locationId: string;
  locationName: string;
  items: PurchaseOrderItem[];
  totalValue: number;
  status: 'RASCUNHO' | 'ENVIADO' | 'APROVADO' | 'ENTREGUE';
  orderDate: string;
  expectedDeliveryDate: string;
  deliveredDate?: string;
  paymentMethod: string;
  notes?: string;
  operator: string;
}

export interface QuotationItem {
  id: string;
  itemId: string;
  itemName: string;
  unit: string;
  quantityNeeded: number;
  prices: {
    supplierId: string;
    supplierName: string;
    unitPrice: number;
    available: boolean;
  }[];
  selectedSupplierId?: string;
}

export type UserDataProfile = 'ADMIN' | 'OPERADOR' | 'LANCADOR' | 'LEITURA' | 'CUSTOM';

export interface AppUser {
  id: string;
  name: string;
  role: string; // 'Chef Executivo' | 'Gerente Geral' | 'Almoxarife' | 'Comprador' | 'Subchef'
  department: string;
  email: string;
  phone?: string;
  status: 'ATIVO' | 'INATIVO';
  permissions: string[];
  avatarColor: string;
  dataProfile?: UserDataProfile;
  canCreate?: boolean; // Pode incluir dados (cadastrar novos registros)
  canEdit?: boolean;   // Pode editar dados existentes
  canDelete?: boolean; // Pode excluir dados
  allowedLocationIds?: string[]; // IDs das lojas com permissão de acesso (ex: ['loc-all'] para todas, ou IDs específicos)
}
