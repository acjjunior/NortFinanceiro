import { TechnicalSheet, Supplier, PurchaseOrder, QuotationItem, AppUser } from '../types/purchases';

export const INITIAL_SUPPLIERS: Supplier[] = [
  {
    id: 'sup-1',
    name: 'Frigorífico Boi Nobre Alimentos Ltda',
    tradeName: 'Boi Nobre Distribuidora',
    cnpj: '04.182.943/0001-92',
    category: 'Carnes & Proteínas',
    contactName: 'Carlos Mendonça',
    phone: '(11) 98765-4321',
    email: 'comercial@boinobre.com.br',
    address: 'Av. Industrial, 1400 - Distrito Industrial',
    city: 'São Paulo',
    state: 'SP',
    paymentTerms: 'Boleto 28 dias',
    deliveryLeadTimeDays: 2,
    rating: 4.9,
    status: 'ATIVO',
  },
  {
    id: 'sup-2',
    name: 'CEAGESP Central de Hortifruti S.A.',
    tradeName: 'Hortifruti & Pomar CEASA',
    cnpj: '18.942.301/0001-55',
    category: 'Hortifruti & Folhagens',
    contactName: 'Mariana Duarte',
    phone: '(11) 97123-8899',
    email: 'pedidos@horticeasa.com.br',
    address: 'Pavilhão H-4, Box 12 - Vila Leopoldina',
    city: 'São Paulo',
    state: 'SP',
    paymentTerms: 'Boleto 14 dias',
    deliveryLeadTimeDays: 1,
    rating: 4.8,
    status: 'ATIVO',
  },
  {
    id: 'sup-3',
    name: 'Laticínios Serra da Canastra Indústria',
    tradeName: 'Serra Queijos & Laticínios',
    cnpj: '22.841.602/0001-40',
    category: 'Laticínios & Frios',
    contactName: 'Antônio Ferreira',
    phone: '(35) 99182-3344',
    email: 'vendas@serralaticinios.com.br',
    address: 'Rodovia MG-050, Km 120',
    city: 'Passos',
    state: 'MG',
    paymentTerms: 'Boleto 21 dias',
    deliveryLeadTimeDays: 3,
    rating: 4.7,
    status: 'ATIVO',
  },
  {
    id: 'sup-4',
    name: 'Distribuidora Imperial de Bebidas e Vinhos',
    tradeName: 'Imperial Bebidas Prime',
    cnpj: '31.554.908/0001-18',
    category: 'Bebidas, Vinhos & Destilados',
    contactName: 'Fernanda Rocha',
    phone: '(11) 98455-7711',
    email: 'contato@imperialbebidas.com.br',
    address: 'Rua das Palmeiras, 350 - Mooca',
    city: 'São Paulo',
    state: 'SP',
    paymentTerms: 'Boleto 30 dias',
    deliveryLeadTimeDays: 2,
    rating: 4.9,
    status: 'ATIVO',
  },
  {
    id: 'sup-5',
    name: 'Embalagens & Descartáveis São Jorge',
    tradeName: 'São Jorge Descartáveis',
    cnpj: '09.332.110/0001-76',
    category: 'Descartáveis & Higiene',
    contactName: 'Roberto Alves',
    phone: '(11) 96322-1100',
    email: 'vendas@saojorgedescarte.com.br',
    address: 'Rua Barão de Ladário, 800 - Brás',
    city: 'São Paulo',
    state: 'SP',
    paymentTerms: 'Boleto 28 dias',
    deliveryLeadTimeDays: 2,
    rating: 4.6,
    status: 'ATIVO',
  }
];

export const INITIAL_RECIPES: TechnicalSheet[] = [
  {
    id: 'rec-1',
    name: 'Picanha Prime na Parrilla (300g)',
    category: 'Pratos Principais',
    yieldServings: 1,
    prepTimeMinutes: 20,
    sellingPrice: 98.00,
    createdAt: '2025-01-15',
    allergens: ['Lactose (manteiga de ervas)'],
    instructions: 'Grelhar a picanha na brasa forte a 15cm da grelha por 4 min de cada lado. Finalizar com flor de sal e manteiga de ervas.',
    ingredients: [
      { itemId: 'item-1', itemName: 'Picanha Bovina Angus Resfriada', unit: 'KG', quantity: 0.35, unitCost: 89.90, totalCost: 31.47 },
      { itemId: 'item-salt', itemName: 'Sal Parrilla com Chimichurri', unit: 'G', quantity: 15, unitCost: 0.05, totalCost: 0.75 },
      { itemId: 'item-butter', itemName: 'Manteiga Extra de Primeira', unit: 'G', quantity: 30, unitCost: 0.045, totalCost: 1.35 },
      { itemId: 'item-farofa', itemName: 'Farofa Especial da Casa', unit: 'G', quantity: 100, unitCost: 0.02, totalCost: 2.00 }
    ]
  },
  {
    id: 'rec-2',
    name: 'Hambúrguer Artesanal Smash Duplo',
    category: 'Pratos Principais',
    yieldServings: 1,
    prepTimeMinutes: 12,
    sellingPrice: 46.00,
    createdAt: '2025-02-01',
    allergens: ['Glúten', 'Lactose'],
    instructions: 'Smash de dois discos de 90g em chapa a 250°C. Cobrir com queijo cheddar, bacon crocante e maionese trufada no pão brioche.',
    ingredients: [
      { itemId: 'item-blend', itemName: 'Blend Bovino Especial (Peito + Costela)', unit: 'KG', quantity: 0.20, unitCost: 34.00, totalCost: 6.80 },
      { itemId: 'item-bun', itemName: 'Pão de Hambúrguer Brioche Artesanal', unit: 'UN', quantity: 1, unitCost: 2.20, totalCost: 2.20 },
      { itemId: 'item-cheddar', itemName: 'Queijo Cheddar Inglês Fatiado', unit: 'KG', quantity: 0.06, unitCost: 55.00, totalCost: 3.30 },
      { itemId: 'item-bacon', itemName: 'Bacon Defumado Artesanal', unit: 'KG', quantity: 0.05, unitCost: 42.00, totalCost: 2.10 },
      { itemId: 'item-mayo', itemName: 'Maionese da Casa com Ervas', unit: 'G', quantity: 30, unitCost: 0.03, totalCost: 0.90 }
    ]
  },
  {
    id: 'rec-3',
    name: 'Risoto de Funghi Secchi & Parmigiano',
    category: 'Pratos Principais',
    yieldServings: 1,
    prepTimeMinutes: 25,
    sellingPrice: 68.00,
    createdAt: '2025-02-10',
    allergens: ['Lactose'],
    instructions: 'Refogar o arroz carnaroli com cebola brunoise e azeite. Hidratar o funghi e deglaçar com vinho branco. Mantecar com manteiga e parmesão.',
    ingredients: [
      { itemId: 'item-rice', itemName: 'Arroz Carnaroli Italiano', unit: 'KG', quantity: 0.12, unitCost: 32.00, totalCost: 3.84 },
      { itemId: 'item-funghi', itemName: 'Funghi Secchi Porcini Chileno', unit: 'KG', quantity: 0.04, unitCost: 190.00, totalCost: 7.60 },
      { itemId: 'item-wine', itemName: 'Vinho Branco Seco Culinário', unit: 'ML', quantity: 80, unitCost: 0.025, totalCost: 2.00 },
      { itemId: 'item-parm', itemName: 'Queijo Parmesão Grana Padano Ralado', unit: 'KG', quantity: 0.05, unitCost: 130.00, totalCost: 6.50 },
      { itemId: 'item-butter2', itemName: 'Manteiga sem Sal Extra', unit: 'G', quantity: 35, unitCost: 0.045, totalCost: 1.58 }
    ]
  },
  {
    id: 'rec-4',
    name: 'Caipirinha Clássica de Cachaça Envelhecida',
    category: 'Bebidas & Drinks',
    yieldServings: 1,
    prepTimeMinutes: 5,
    sellingPrice: 28.00,
    createdAt: '2025-02-18',
    allergens: [],
    instructions: 'Macerar o limão tahiti fatiado com açúcar cristal no copo. Adicionar gelo em cubos e 60ml de cachaça artesanal. Mexer vigorosamente.',
    ingredients: [
      { itemId: 'item-cachaca', itemName: 'Cachaça Artesanal Carvalho', unit: 'ML', quantity: 60, unitCost: 0.06, totalCost: 3.60 },
      { itemId: 'item-lime', itemName: 'Limão Tahiti Selecionado', unit: 'UN', quantity: 1, unitCost: 0.80, totalCost: 0.80 },
      { itemId: 'item-sugar', itemName: 'Açúcar Cristal Orgânico', unit: 'G', quantity: 20, unitCost: 0.008, totalCost: 0.16 },
      { itemId: 'item-ice', itemName: 'Gelo Filtrado em Cubos', unit: 'KG', quantity: 0.15, unitCost: 1.50, totalCost: 0.23 }
    ]
  }
];

export const INITIAL_PURCHASE_ORDERS: PurchaseOrder[] = [
  {
    id: 'po-101',
    orderNumber: 'PED-2025-089',
    supplierId: 'sup-1',
    supplierName: 'Boi Nobre Distribuidora',
    locationId: 'loc-sp1',
    locationName: 'Steakhouse Prime Jardins',
    items: [
      { itemId: 'item-1', itemName: 'Picanha Bovina Angus Resfriada', unit: 'KG', quantity: 50, unitPrice: 89.90, totalPrice: 4495.00 },
      { itemId: 'item-2', itemName: 'Filé Mignon Bovino Limpo', unit: 'KG', quantity: 30, unitPrice: 78.50, totalPrice: 2355.00 },
      { itemId: 'item-3', itemName: 'Costela Prime Rib Angus', unit: 'KG', quantity: 25, unitPrice: 65.00, totalPrice: 1625.00 }
    ],
    totalValue: 8475.00,
    status: 'APROVADO',
    orderDate: '2025-09-01',
    expectedDeliveryDate: '2025-09-04',
    paymentMethod: 'Boleto 28 dias',
    notes: 'Entrega na câmara frigorífica às 07h da manhã.',
    operator: 'Chef Executivo Rodrigo'
  },
  {
    id: 'po-102',
    orderNumber: 'PED-2025-090',
    supplierId: 'sup-2',
    supplierName: 'Hortifruti & Pomar CEASA',
    locationId: 'loc-sp1',
    locationName: 'Steakhouse Prime Jardins',
    items: [
      { itemId: 'item-tomate', itemName: 'Tomate Italiano Selecionado', unit: 'KG', quantity: 40, unitPrice: 7.90, totalPrice: 316.00 },
      { itemId: 'item-cebola', itemName: 'Cebola Roxa Especial', unit: 'KG', quantity: 30, unitPrice: 6.20, totalPrice: 186.00 },
      { itemId: 'item-folhas', itemName: 'Rúcula Selvagem Hidropônica (Maço)', unit: 'UN', quantity: 50, unitPrice: 3.50, totalPrice: 175.00 }
    ],
    totalValue: 677.00,
    status: 'ENTREGUE',
    orderDate: '2025-08-30',
    expectedDeliveryDate: '2025-08-31',
    deliveredDate: '2025-08-31',
    paymentMethod: 'Boleto 14 dias',
    notes: 'Pedido conferido na balança e recebido sem avarias.',
    operator: 'Almoxarife Chefe Marcos'
  },
  {
    id: 'po-103',
    orderNumber: 'PED-2025-091',
    supplierId: 'sup-3',
    supplierName: 'Serra Queijos & Laticínios',
    locationId: 'loc-rj1',
    locationName: 'Trattoria Bella Pasta Ipanema',
    items: [
      { itemId: 'item-parm', itemName: 'Queijo Parmesão Grana Padano Ralado', unit: 'KG', quantity: 15, unitPrice: 125.00, totalPrice: 1875.00 },
      { itemId: 'item-mussarela', itemName: 'Mussarela de Búfala Bolinha', unit: 'KG', quantity: 20, unitPrice: 48.00, totalPrice: 960.00 }
    ],
    totalValue: 2835.00,
    status: 'ENVIADO',
    orderDate: '2025-09-02',
    expectedDeliveryDate: '2025-09-05',
    paymentMethod: 'Boleto 21 dias',
    notes: 'Aguardando despacho da fábrica em Minas Gerais.',
    operator: 'Gerente Geral Bruno'
  }
];

export const INITIAL_QUOTATIONS: QuotationItem[] = [
  {
    id: 'quot-1',
    itemId: 'item-picanha',
    itemName: 'Picanha Angus Certificada Resfriada (KG)',
    unit: 'KG',
    quantityNeeded: 120,
    prices: [
      { supplierId: 'sup-1', supplierName: 'Boi Nobre Distribuidora', unitPrice: 87.50, available: true },
      { supplierId: 'sup-carnes-sul', supplierName: 'Carnes do Sul Alimentos', unitPrice: 92.00, available: true },
      { supplierId: 'sup-frigo-prime', supplierName: 'FrigoPrime Distribuidora', unitPrice: 89.90, available: true }
    ],
    selectedSupplierId: 'sup-1'
  },
  {
    id: 'quot-2',
    itemId: 'item-parm',
    itemName: 'Queijo Grana Padano D.O.P. (KG)',
    unit: 'KG',
    quantityNeeded: 35,
    prices: [
      { supplierId: 'sup-3', supplierName: 'Serra Queijos & Laticínios', unitPrice: 128.00, available: true },
      { supplierId: 'sup-italy-foods', supplierName: 'Italy Imports Alimentos', unitPrice: 135.00, available: true },
      { supplierId: 'sup-euro-frios', supplierName: 'Euro Frios Gourmet', unitPrice: 126.50, available: true }
    ],
    selectedSupplierId: 'sup-euro-frios'
  },
  {
    id: 'quot-3',
    itemId: 'item-tomate',
    itemName: 'Tomate Italiano Caixa 20kg',
    unit: 'CX',
    quantityNeeded: 15,
    prices: [
      { supplierId: 'sup-2', supplierName: 'Hortifruti & Pomar CEASA', unitPrice: 110.00, available: true },
      { supplierId: 'sup-dist-verde', supplierName: 'Distribuidora Verde Vida', unitPrice: 125.00, available: true },
      { supplierId: 'sup-ceagesp-box', supplierName: 'CEAGESP Box 34 Alimentos', unitPrice: 108.00, available: true }
    ],
    selectedSupplierId: 'sup-ceagesp-box'
  }
];

export const INITIAL_USERS: AppUser[] = [
  {
    id: 'usr-1',
    name: 'Chef Rodrigo Albuquerque',
    role: 'Chef Executivo Geral',
    department: 'Cozinha & Cardápio',
    email: 'rodrigo.chef@restaurantegroup.com',
    phone: '(11) 98822-1100',
    status: 'ATIVO',
    permissions: ['Estoque Total', 'Ficha Técnica', 'Aprovação de Compras', 'Gestão de Lojas'],
    avatarColor: 'bg-emerald-600',
    dataProfile: 'ADMIN',
    canCreate: true,
    canEdit: true,
    canDelete: true,
    allowedLocationIds: ['loc-all']
  },
  {
    id: 'usr-2',
    name: 'Marcos Vinícius Almoxarifado',
    role: 'Almoxarife Chefe',
    department: 'Estoque & Recebimento',
    email: 'marcos.estoque@restaurantegroup.com',
    phone: '(11) 97711-2233',
    status: 'ATIVO',
    permissions: ['Entrada e Saída', 'Auditoria Cega', 'Etiquetagem Barcode', 'Controle de Lotes'],
    avatarColor: 'bg-blue-600',
    dataProfile: 'OPERADOR',
    canCreate: true,
    canEdit: true,
    canDelete: false,
    allowedLocationIds: ['loja-sp-jardins', 'loja-sp-itaim']
  },
  {
    id: 'usr-3',
    name: 'Carolina Santos Compras',
    role: 'Gerente de Compras & Suprimentos',
    department: 'Compras & Negociação',
    email: 'carolina.compras@restaurantegroup.com',
    phone: '(11) 99344-5566',
    status: 'ATIVO',
    permissions: ['Pedidos de Compra', 'Cotações de Fornecedores', 'Controle Financeiro', 'Cadastro de Fornecedores'],
    avatarColor: 'bg-amber-600',
    dataProfile: 'OPERADOR',
    canCreate: true,
    canEdit: true,
    canDelete: false,
    allowedLocationIds: ['loc-all']
  },
  {
    id: 'usr-4',
    name: 'Bruno Meirelles Gerência',
    role: 'Gerente de Operações de Loja',
    department: 'Operações & Salão',
    email: 'bruno.gerente@restaurantegroup.com',
    phone: '(21) 98111-9988',
    status: 'ATIVO',
    permissions: ['Baixa de Consumo', 'Transferência entre Lojas', 'Relatórios de CMV'],
    avatarColor: 'bg-purple-600',
    dataProfile: 'ADMIN',
    canCreate: true,
    canEdit: true,
    canDelete: true,
    allowedLocationIds: ['loja-rj-ipanema', 'loja-rj-leblon']
  }
];

const STORAGE_KEYS = {
  SUPPLIERS: 'stock_flow_suppliers_v1',
  RECIPES: 'stock_flow_recipes_v1',
  PURCHASE_ORDERS: 'stock_flow_purchase_orders_v1',
  QUOTATIONS: 'stock_flow_quotations_v1',
  USERS: 'stock_flow_users_v1'
};

export const purchaseStorage = {
  getSuppliers(): Supplier[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SUPPLIERS);
      return data ? JSON.parse(data) : INITIAL_SUPPLIERS;
    } catch {
      return INITIAL_SUPPLIERS;
    }
  },
  saveSuppliers(suppliers: Supplier[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.SUPPLIERS, JSON.stringify(suppliers));
    } catch (e) {
      console.error(e);
    }
  },

  getRecipes(): TechnicalSheet[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.RECIPES);
      return data ? JSON.parse(data) : INITIAL_RECIPES;
    } catch {
      return INITIAL_RECIPES;
    }
  },
  saveRecipes(recipes: TechnicalSheet[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.RECIPES, JSON.stringify(recipes));
    } catch (e) {
      console.error(e);
    }
  },

  getPurchaseOrders(): PurchaseOrder[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.PURCHASE_ORDERS);
      return data ? JSON.parse(data) : INITIAL_PURCHASE_ORDERS;
    } catch {
      return INITIAL_PURCHASE_ORDERS;
    }
  },
  savePurchaseOrders(orders: PurchaseOrder[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.PURCHASE_ORDERS, JSON.stringify(orders));
    } catch (e) {
      console.error(e);
    }
  },

  getQuotations(): QuotationItem[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.QUOTATIONS);
      return data ? JSON.parse(data) : INITIAL_QUOTATIONS;
    } catch {
      return INITIAL_QUOTATIONS;
    }
  },
  saveQuotations(quots: QuotationItem[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.QUOTATIONS, JSON.stringify(quots));
    } catch (e) {
      console.error(e);
    }
  },

  getUsers(): AppUser[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.USERS);
      if (!data) return INITIAL_USERS;
      const parsed: AppUser[] = JSON.parse(data);
      return parsed.map(u => ({
        ...u,
        dataProfile: u.dataProfile || (u.role?.includes('Chef') || u.role?.includes('Geral') ? 'ADMIN' : 'OPERADOR'),
        canCreate: u.canCreate !== undefined ? u.canCreate : true,
        canEdit: u.canEdit !== undefined ? u.canEdit : true,
        canDelete: u.canDelete !== undefined ? u.canDelete : (u.role?.includes('Chef') || u.role?.includes('Geral')),
        allowedLocationIds: u.allowedLocationIds && u.allowedLocationIds.length > 0 ? u.allowedLocationIds : ['loc-all']
      }));
    } catch {
      return INITIAL_USERS;
    }
  },
  saveUsers(users: AppUser[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    } catch (e) {
      console.error(e);
    }
  }
};

export const purchaseStorageService = purchaseStorage;
