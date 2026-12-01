import { Brand, Division, InventoryItem, NetworkGroup, StockMovement, WarehouseLocation } from '../types/inventory';

export const INITIAL_BRANDS: Brand[] = [
  {
    id: 'brand-steakhouse',
    name: 'Steakhouse Prime',
    segment: 'Carnes Nobres & Grelhados',
    color: '#dc2626',
    description: 'Cortes nobres certificados Angus e Wagyu, parrilla e adega premium',
    createdAt: '2025-01-10',
  },
  {
    id: 'brand-trattoria',
    name: 'Trattoria Bella Pasta',
    segment: 'Cozinha Italiana Clássica',
    color: '#059669',
    description: 'Massas artesanais de fabricação própria, molhos clássicos e antepastos',
    createdAt: '2025-02-15',
  },
  {
    id: 'brand-burger',
    name: 'Burger Craft & Pub',
    segment: 'Hamburgueria Artesanal & Chopes',
    color: '#d97706',
    description: 'Burgers artesanais defumados na brasa, chopes especiais e petiscos de boteco',
    createdAt: '2025-03-01',
  },
];

export const INITIAL_DIVISIONS: Division[] = [
  {
    id: 'div-sp',
    name: 'São Paulo - SP',
    city: 'São Paulo',
    state: 'SP',
    region: 'Sudeste (Capital)',
    notes: 'Praça principal com centro de distribuição rápido e logística diária',
  },
  {
    id: 'div-rj',
    name: 'Rio de Janeiro - RJ',
    city: 'Rio de Janeiro',
    state: 'RJ',
    region: 'Sudeste (Litoral)',
    notes: 'Operação da Zona Sul com alta demanda turística e fins de semana intensos',
  },
  {
    id: 'div-mg',
    name: 'Belo Horizonte - MG',
    city: 'Belo Horizonte',
    state: 'MG',
    region: 'Sudeste (Interior)',
    notes: 'Polo gastronômico Savassi com foco em chopes artesanais e carnes locais',
  },
  {
    id: 'div-cps',
    name: 'Campinas - SP',
    city: 'Campinas',
    state: 'SP',
    region: 'Sudeste (Interior)',
    notes: 'Unidade regional do interior paulista, bairro Cambuí',
  },
];

export const INITIAL_NETWORK_GROUPS: NetworkGroup[] = [
  {
    id: 'group-alpha',
    name: 'Grupo Gastronômico Alpha',
    holdingCnpj: '14.288.901/0001-44',
    legalRepresentative: 'Roberto Silveira & Sócios',
    description: 'Holding de controle das operações de São Paulo e interior',
  },
  {
    id: 'group-litoral',
    name: 'Rede Litoral Food Services',
    holdingCnpj: '28.391.044/0001-80',
    legalRepresentative: 'Rodrigo Nogueira Participações',
    description: 'Sociedade de investimentos focada na expansão da orla carioca',
  },
  {
    id: 'group-minas',
    name: 'Holding Minas Gourmet',
    holdingCnpj: '33.109.876/0001-12',
    legalRepresentative: 'Camila Guimarães Gestão',
    description: 'Franquias e parcerias estratégicas em Minas Gerais',
  },
];

export const INITIAL_LOCATIONS: WarehouseLocation[] = [
  { 
    id: 'loc-all', 
    name: 'Todas as Lojas (Consolidado Rede)', 
    code: 'ALL', 
    brand: 'Todas as Marcas',
    division: 'Nacional',
    networkGroup: 'Holding Corporativa Global',
    status: 'ATIVA',
    businessShare: 100,
    address: 'Visão consolidada de todas as empresas e unidades', 
    isPrimary: false 
  },
  { 
    id: 'loja-sp-jardins', 
    name: 'Loja Jardins Prime', 
    code: 'LJ-SP01', 
    cnpj: '14.288.901/0001-44',
    brand: 'Steakhouse Prime',
    division: 'São Paulo - SP',
    networkGroup: 'Grupo Gastronômico Alpha',
    status: 'ATIVA',
    businessShare: 100,
    address: 'Rua Oscar Freire, 1120 - Jardins, São Paulo - SP', 
    manager: 'Carlos Eduardo Ramos',
    phone: '(11) 3088-4500',
    isPrimary: true 
  },
  { 
    id: 'loja-sp-itaim', 
    name: 'Loja Itaim Bibi', 
    code: 'LJ-SP02', 
    cnpj: '14.288.901/0002-25',
    brand: 'Trattoria Bella Pasta',
    division: 'São Paulo - SP',
    networkGroup: 'Grupo Gastronômico Alpha',
    status: 'ATIVA',
    businessShare: 80,
    address: 'Rua Joaquim Floriano, 460 - Itaim Bibi, São Paulo - SP', 
    manager: 'Mariana Silveira',
    phone: '(11) 3167-2200'
  },
  { 
    id: 'loja-rj-ipanema', 
    name: 'Loja Ipanema Mar', 
    code: 'LJ-RJ01', 
    cnpj: '28.391.044/0001-80',
    brand: 'Steakhouse Prime',
    division: 'Rio de Janeiro - RJ',
    networkGroup: 'Rede Litoral Food Services',
    status: 'ATIVA',
    businessShare: 50,
    address: 'Av. Garcia d\'Ávila, 88 - Ipanema, Rio de Janeiro - RJ', 
    manager: 'Rodrigo Nogueira',
    phone: '(21) 2522-7700'
  },
  { 
    id: 'loja-bh-savassi', 
    name: 'Loja Savassi Gastrô', 
    code: 'LJ-MG01', 
    cnpj: '33.109.876/0001-12',
    brand: 'Burger Craft & Pub',
    division: 'Belo Horizonte - MG',
    networkGroup: 'Holding Minas Gourmet',
    status: 'ATIVA',
    businessShare: 75,
    address: 'Rua Fernandes Tourinho, 250 - Savassi, Belo Horizonte - MG', 
    manager: 'Camila Guimarães',
    phone: '(31) 3281-9000'
  },
  { 
    id: 'loja-cps-cambui', 
    name: 'Loja Cambuí Bistro', 
    code: 'LJ-CP01', 
    cnpj: '14.288.901/0003-06',
    brand: 'Trattoria Bella Pasta',
    division: 'Campinas - SP',
    networkGroup: 'Grupo Gastronômico Alpha',
    status: 'INATIVA',
    businessShare: 40,
    address: 'Rua Coronel Quirino, 890 - Cambuí, Campinas - SP', 
    manager: 'Fernando Dias',
    phone: '(19) 3254-1100'
  },
];

// Helper to get future date string YYYY-MM-DD
const getFutureDate = (daysAhead: number) => {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toISOString().slice(0, 10);
};

export const INITIAL_ITEMS: InventoryItem[] = [
  {
    id: 'item-1',
    sku: 'CAR-PIC-001',
    barcode: '7891000123456',
    name: 'Picanha Bovina Resfriada Prime',
    category: 'Carnes & Aves',
    unit: 'KG',
    itemType: 'INSUMO',
    storageCondition: 'REFRIGERADO',
    expirationDate: getFutureDate(4), // Vence em 4 dias!
    batchNumber: 'LT-BOV-2026-08',
    costPrice: 68.00,
    salePrice: 129.90,
    minStock: 15,
    maxStock: 80,
    stocks: {
      'loja-sp-jardins': 28,
      'loja-sp-itaim': 16,
      'loja-rj-ipanema': 12,
      'loja-bh-savassi': 10,
      'loja-cps-cambui': 0,
    },
    supplier: 'Frigorífico Boi Nobre Alimentos',
    shelfLocation: 'Câmara Fria - Prateleira A1 (Bovinos)',
    description: 'Peça nobre embalada a vácuo, capa de gordura uniforme, maturação controlada.',
    imageUrl: 'https://images.unsplash.com/photo-1558030006-450675393462?w=300&auto=format&fit=crop&q=60',
    updatedAt: new Date(Date.now() - 3600000 * 3).toISOString(),
  },
  {
    id: 'item-2',
    sku: 'PSC-SAL-002',
    barcode: '7898555120011',
    name: 'Filé de Salmão Fresco Chileno',
    category: 'Peixes & Frutos do Mar',
    unit: 'KG',
    itemType: 'INSUMO',
    storageCondition: 'REFRIGERADO',
    expirationDate: getFutureDate(2), // Crítico: vence em 2 dias!
    batchNumber: 'LT-CHI-998',
    costPrice: 74.50,
    salePrice: 145.00,
    minStock: 8,
    maxStock: 35,
    stocks: {
      'loja-sp-jardins': 8,
      'loja-sp-itaim': 5,
      'loja-rj-ipanema': 7,
      'loja-bh-savassi': 4,
      'loja-cps-cambui': 0,
    },
    supplier: 'Pescados Mar Azul Distribuidora',
    shelfLocation: 'Câmara Fria - Gaveta Pescados Frescos',
    description: 'Filé de salmão fresco premium com pele, sem espinhas, ideal para grelhados e sashimi.',
    imageUrl: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=300&auto=format&fit=crop&q=60',
    updatedAt: new Date(Date.now() - 3600000 * 5).toISOString(),
  },
  {
    id: 'item-3',
    sku: 'LAT-PAR-003',
    barcode: '7891234987654',
    name: 'Queijo Parmesão Grana Padano DOP',
    category: 'Laticínios & Frios',
    unit: 'KG',
    itemType: 'INSUMO',
    storageCondition: 'REFRIGERADO',
    expirationDate: getFutureDate(75),
    batchNumber: 'LT-DOP-441',
    costPrice: 110.00,
    salePrice: 198.00,
    minStock: 5,
    maxStock: 25,
    stocks: {
      'loja-sp-jardins': 10,
      'loja-sp-itaim': 12,
      'loja-rj-ipanema': 4,
      'loja-bh-savassi': 6,
      'loja-cps-cambui': 0,
    },
    supplier: 'Casa Italiana Importadora',
    shelfLocation: 'Câmara Fria - Prateleira Laticínios',
    description: 'Queijo duro italiano original maturado por 16 meses, para massas, risotos e carpaccios.',
    imageUrl: 'https://images.unsplash.com/photo-1452195100486-9cc805987862?w=300&auto=format&fit=crop&q=60',
    updatedAt: new Date(Date.now() - 3600000 * 12).toISOString(),
  },
  {
    id: 'item-4',
    sku: 'HFR-TOM-004',
    barcode: '7896543210987',
    name: 'Tomate Italiano Selecionado Madurinho',
    category: 'Hortifrúti & Frescos',
    unit: 'KG',
    itemType: 'INSUMO',
    storageCondition: 'REFRIGERADO',
    expirationDate: getFutureDate(5),
    batchNumber: 'CEASA-0309',
    costPrice: 7.20,
    salePrice: 14.90,
    minStock: 20,
    maxStock: 100,
    stocks: {
      'loja-sp-jardins': 15,
      'loja-sp-itaim': 12,
      'loja-rj-ipanema': 18,
      'loja-bh-savassi': 9,
      'loja-cps-cambui': 0,
    },
    supplier: 'Distribuidora Ceasa Hortifrúti',
    shelfLocation: 'Câmara Hortifrúti - Caixa 02',
    description: 'Tomates alongados tipo italiano, alta polpa e acidez equilibrada para molhos pomodoro.',
    imageUrl: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=300&auto=format&fit=crop&q=60',
    updatedAt: new Date(Date.now() - 3600000 * 8).toISOString(),
  },
  {
    id: 'item-5',
    sku: 'MRC-AZE-005',
    barcode: '7893322110099',
    name: 'Azeite de Oliva Extra Virgem 500ml',
    category: 'Mercearia & Secos',
    unit: 'GF',
    itemType: 'INSUMO',
    storageCondition: 'SECO',
    expirationDate: getFutureDate(240),
    batchNumber: 'LT-EV-708',
    costPrice: 38.90,
    salePrice: 62.00,
    minStock: 24,
    maxStock: 120,
    stocks: {
      'loja-sp-jardins': 36,
      'loja-sp-itaim': 48,
      'loja-rj-ipanema': 24,
      'loja-bh-savassi': 18,
      'loja-cps-cambui': 0,
    },
    supplier: 'Gallo / Herdade Alimentos',
    shelfLocation: 'Despensa Seca - Prateleira B01',
    description: 'Azeite extravirgem acidez máxima 0,2%, engarrafado em vidro escuro.',
    imageUrl: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=300&auto=format&fit=crop&q=60',
    updatedAt: new Date(Date.now() - 3600000 * 18).toISOString(),
  },
  {
    id: 'item-6',
    sku: 'MRC-FAR-006',
    barcode: '7897788990011',
    name: 'Farinha de Trigo Italiana Tipo 00 1kg',
    category: 'Mercearia & Secos',
    unit: 'KG',
    itemType: 'INSUMO',
    storageCondition: 'SECO',
    expirationDate: getFutureDate(150),
    batchNumber: 'LT-CAP-331',
    costPrice: 9.80,
    salePrice: 19.50,
    minStock: 30,
    maxStock: 200,
    stocks: {
      'loja-sp-jardins': 60,
      'loja-sp-itaim': 95,
      'loja-rj-ipanema': 40,
      'loja-bh-savassi': 25,
      'loja-cps-cambui': 0,
    },
    supplier: 'Moinho Caputo Importações',
    shelfLocation: 'Despensa Seca - Palete 01',
    description: 'Farinha italiana especial de moagem fina W300 para pizzas napolitanas e massas frescas.',
    imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=300&auto=format&fit=crop&q=60',
    updatedAt: new Date(Date.now() - 3600000 * 22).toISOString(),
  },
  {
    id: 'item-7',
    sku: 'BEB-IPA-007',
    barcode: '7894455667788',
    name: 'Cerveja Artesanal IPA 500ml',
    category: 'Bebidas & Vinhos',
    unit: 'GF',
    itemType: 'BEBIDA_REVENDA',
    storageCondition: 'REFRIGERADO',
    expirationDate: getFutureDate(90),
    batchNumber: 'LT-IPA-552',
    costPrice: 12.00,
    salePrice: 28.00,
    minStock: 36,
    maxStock: 180,
    stocks: {
      'loja-sp-jardins': 48,
      'loja-sp-itaim': 30,
      'loja-rj-ipanema': 60,
      'loja-bh-savassi': 72,
      'loja-cps-cambui': 0,
    },
    supplier: 'Cervejaria Colorado / Ambev Craft',
    shelfLocation: 'Bar - Geladeira Expositora 01',
    description: 'Cerveja India Pale Ale com aroma de lúpulos cítricos e amargor marcante.',
    imageUrl: 'https://images.unsplash.com/photo-1608270586620-248524c67de9?w=300&auto=format&fit=crop&q=60',
    updatedAt: new Date(Date.now() - 3600000 * 14).toISOString(),
  },
  {
    id: 'item-8',
    sku: 'BEB-VIN-008',
    barcode: '7899988776655',
    name: 'Vinho Tinto Cabernet Sauvignon Reserva 750ml',
    category: 'Bebidas & Vinhos',
    unit: 'GF',
    itemType: 'BEBIDA_REVENDA',
    storageCondition: 'SECO',
    expirationDate: getFutureDate(720),
    batchNumber: 'SAF-2023-CS',
    costPrice: 42.00,
    salePrice: 110.00,
    minStock: 12,
    maxStock: 60,
    stocks: {
      'loja-sp-jardins': 18,
      'loja-sp-itaim': 22,
      'loja-rj-ipanema': 16,
      'loja-bh-savassi': 14,
      'loja-cps-cambui': 0,
    },
    supplier: 'Vinícola Miolo / Importadora Grand Cru',
    shelfLocation: 'Bar - Adega Climatizada Coluna 02',
    description: 'Vinho encorpado com passagem por carvalho francês, notas de frutas negras e especiarias.',
    imageUrl: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=300&auto=format&fit=crop&q=60',
    updatedAt: new Date(Date.now() - 3600000 * 6).toISOString(),
  },
  {
    id: 'item-9',
    sku: 'EMB-PIZ-009',
    barcode: '7898877665544',
    name: 'Caixa de Pizza Oitavada 35cm Kraft Delivery',
    category: 'Embalagens & Descartáveis',
    unit: 'PCT',
    itemType: 'DESCARTAVEL',
    storageCondition: 'SECO',
    expirationDate: undefined,
    batchNumber: 'LT-EMB-102',
    costPrice: 45.00,
    salePrice: 0.00,
    minStock: 20,
    maxStock: 150,
    stocks: {
      'loja-sp-jardins': 30,
      'loja-sp-itaim': 45,
      'loja-rj-ipanema': 20,
      'loja-bh-savassi': 35,
      'loja-cps-cambui': 0,
    },
    supplier: 'Klabin Embalagens Food',
    shelfLocation: 'Despensa - Prateleira Descartáveis Superior',
    description: 'Pacote com 50 caixas reforçadas com respiro anti-umidade para delivery gastronômico.',
    imageUrl: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=300&auto=format&fit=crop&q=60',
    updatedAt: new Date(Date.now() - 3600000 * 30).toISOString(),
  },
  {
    id: 'item-10',
    sku: 'LIM-DET-010',
    barcode: '7892233445566',
    name: 'Detergente Desengordurante Clorado 5L (Anvisa)',
    category: 'Limpeza & Sanitização',
    unit: 'GL',
    itemType: 'LIMPEZA',
    storageCondition: 'SECO',
    expirationDate: getFutureDate(365),
    batchNumber: 'QUIM-980',
    costPrice: 32.00,
    salePrice: 0.00,
    minStock: 4,
    maxStock: 20,
    stocks: {
      'loja-sp-jardins': 6,
      'loja-sp-itaim': 5,
      'loja-rj-ipanema': 4,
      'loja-bh-savassi': 3,
      'loja-cps-cambui': 0,
    },
    supplier: 'Diversey Brasil Higiene',
    shelfLocation: 'DML - Armário de Produtos Químicos',
    description: 'Desengordurante profissional concentrado bactericida para pisos, coifas e bancadas inox.',
    imageUrl: 'https://images.unsplash.com/photo-1585421514738-01798e348b17?w=300&auto=format&fit=crop&q=60',
    updatedAt: new Date(Date.now() - 3600000 * 16).toISOString(),
  }
];

export const INITIAL_MOVEMENTS: StockMovement[] = [
  {
    id: 'mov-1',
    timestamp: new Date(Date.now() - 3600000 * 1).toISOString(),
    itemId: 'item-1',
    itemSku: 'CAR-PIC-001',
    itemName: 'Picanha Bovina Resfriada Prime',
    type: 'SAIDA',
    quantity: 4,
    locationId: 'loja-sp-jardins',
    previousStock: 32,
    newStock: 28,
    reason: 'Consumo de Produção Cozinha Almoço',
    operator: 'Chef Rodrigo Santos',
    documentNumber: 'PED-ALM-14',
  },
  {
    id: 'mov-2',
    timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
    itemId: 'item-7',
    itemSku: 'BEB-IPA-007',
    itemName: 'Cerveja Artesanal IPA 500ml',
    type: 'SAIDA',
    quantity: 6,
    locationId: 'loja-bh-savassi',
    previousStock: 78,
    newStock: 72,
    reason: 'Venda Salão Mesas 04 e 07',
    operator: 'Bartender Lucas',
    documentNumber: 'COM-8821',
  },
  {
    id: 'mov-3',
    timestamp: new Date(Date.now() - 3600000 * 4).toISOString(),
    itemId: 'item-4',
    itemSku: 'HFR-TOM-004',
    itemName: 'Tomate Italiano Selecionado Madurinho',
    type: 'ENTRADA',
    quantity: 20,
    locationId: 'loja-rj-ipanema',
    previousStock: 0,
    newStock: 20,
    reason: 'Recebimento Ceasa - NF 19804',
    operator: 'Estoquista Mariana',
    documentNumber: 'NF-19804',
  },
  {
    id: 'mov-4',
    timestamp: new Date(Date.now() - 3600000 * 6).toISOString(),
    itemId: 'item-5',
    itemSku: 'MRC-AZE-005',
    itemName: 'Azeite de Oliva Extra Virgem 500ml',
    type: 'TRANSFERENCIA',
    quantity: 12,
    fromLocationId: 'loja-sp-jardins',
    toLocationId: 'loja-sp-itaim',
    locationId: 'loja-sp-itaim',
    previousStock: 36,
    newStock: 48,
    reason: 'Transferência entre Filiais (Grupo Alpha)',
    operator: 'Logística Matriz',
  }
];

export const DEFAULT_CATEGORIES: string[] = [
  'Carnes & Aves',
  'Peixes & Frutos do Mar',
  'Hortifrúti & Frescos',
  'Laticínios & Frios',
  'Mercearia & Secos',
  'Bebidas & Vinhos',
  'Temperos & Especiarias',
  'Embalagens & Descartáveis',
  'Limpeza & Sanitização',
  'Sobremesas & Confeitaria',
  'Outros'
];

const STORAGE_KEYS = {
  ITEMS: 'resto_stockflow_items_v3',
  MOVEMENTS: 'resto_stockflow_movements_v3',
  LOCATIONS: 'resto_stockflow_locations_v3',
  ACTIVE_LOCATION: 'resto_stockflow_activeloc_v3',
  CURRENT_OPERATOR: 'resto_stockflow_operator_v3',
  BRANDS: 'resto_stockflow_brands_v2',
  DIVISIONS: 'resto_stockflow_divisions_v2',
  NETWORK_GROUPS: 'resto_stockflow_groups_v2',
  CATEGORIES: 'resto_stockflow_categories_v3',
};

export const storageService = {
  getItems(): InventoryItem[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.ITEMS);
      if (!data) {
        this.saveItems(INITIAL_ITEMS);
        return INITIAL_ITEMS;
      }
      return JSON.parse(data);
    } catch {
      return INITIAL_ITEMS;
    }
  },

  saveItems(items: InventoryItem[]) {
    localStorage.setItem(STORAGE_KEYS.ITEMS, JSON.stringify(items));
  },

  getMovements(): StockMovement[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.MOVEMENTS);
      if (!data) {
        this.saveMovements(INITIAL_MOVEMENTS);
        return INITIAL_MOVEMENTS;
      }
      return JSON.parse(data);
    } catch {
      return INITIAL_MOVEMENTS;
    }
  },

  saveMovements(movements: StockMovement[]) {
    localStorage.setItem(STORAGE_KEYS.MOVEMENTS, JSON.stringify(movements));
  },

  getBrands(): Brand[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.BRANDS);
      if (!data) {
        this.saveBrands(INITIAL_BRANDS);
        return INITIAL_BRANDS;
      }
      return JSON.parse(data);
    } catch {
      return INITIAL_BRANDS;
    }
  },

  saveBrands(brands: Brand[]) {
    localStorage.setItem(STORAGE_KEYS.BRANDS, JSON.stringify(brands));
  },

  addBrand(brand: Brand) {
    const list = this.getBrands();
    const updated = [brand, ...list];
    this.saveBrands(updated);
    return updated;
  },

  updateBrand(id: string, updatedData: Partial<Brand>) {
    const list = this.getBrands();
    const updated = list.map(b => b.id === id ? { ...b, ...updatedData, updatedAt: new Date().toISOString() } : b);
    this.saveBrands(updated);
    return updated;
  },

  deleteBrand(id: string) {
    const list = this.getBrands();
    const updated = list.filter(b => b.id !== id);
    this.saveBrands(updated);
    return updated;
  },

  getDivisions(): Division[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.DIVISIONS);
      if (!data) {
        this.saveDivisions(INITIAL_DIVISIONS);
        return INITIAL_DIVISIONS;
      }
      return JSON.parse(data);
    } catch {
      return INITIAL_DIVISIONS;
    }
  },

  saveDivisions(divisions: Division[]) {
    localStorage.setItem(STORAGE_KEYS.DIVISIONS, JSON.stringify(divisions));
  },

  addDivision(division: Division) {
    const list = this.getDivisions();
    const updated = [division, ...list];
    this.saveDivisions(updated);
    return updated;
  },

  updateDivision(id: string, updatedData: Partial<Division>) {
    const list = this.getDivisions();
    const updated = list.map(d => d.id === id ? { ...d, ...updatedData, updatedAt: new Date().toISOString() } : d);
    this.saveDivisions(updated);
    return updated;
  },

  deleteDivision(id: string) {
    const list = this.getDivisions();
    const updated = list.filter(d => d.id !== id);
    this.saveDivisions(updated);
    return updated;
  },

  getNetworkGroups(): NetworkGroup[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.NETWORK_GROUPS);
      if (!data) {
        this.saveNetworkGroups(INITIAL_NETWORK_GROUPS);
        return INITIAL_NETWORK_GROUPS;
      }
      return JSON.parse(data);
    } catch {
      return INITIAL_NETWORK_GROUPS;
    }
  },

  saveNetworkGroups(groups: NetworkGroup[]) {
    localStorage.setItem(STORAGE_KEYS.NETWORK_GROUPS, JSON.stringify(groups));
  },

  addNetworkGroup(group: NetworkGroup) {
    const list = this.getNetworkGroups();
    const updated = [group, ...list];
    this.saveNetworkGroups(updated);
    return updated;
  },

  updateNetworkGroup(id: string, updatedData: Partial<NetworkGroup>) {
    const list = this.getNetworkGroups();
    const updated = list.map(g => g.id === id ? { ...g, ...updatedData, updatedAt: new Date().toISOString() } : g);
    this.saveNetworkGroups(updated);
    return updated;
  },

  deleteNetworkGroup(id: string) {
    const list = this.getNetworkGroups();
    const updated = list.filter(g => g.id !== id);
    this.saveNetworkGroups(updated);
    return updated;
  },

  getLocations(): WarehouseLocation[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.LOCATIONS);
      if (!data) {
        this.saveLocations(INITIAL_LOCATIONS);
        return INITIAL_LOCATIONS;
      }
      const parsed: WarehouseLocation[] = JSON.parse(data);
      // Garantir integridade e preenchimento de campos multiempresa
      const sanitized = parsed.map(loc => ({
        ...loc,
        brand: loc.brand || (loc.id === 'loc-all' ? 'Todas as Marcas' : 'Marca Principal'),
        division: loc.division || (loc.id === 'loc-all' ? 'Nacional' : 'São Paulo - SP'),
        networkGroup: loc.networkGroup || 'Grupo Gastronômico Alpha',
        status: (loc.status === 'INATIVA' ? 'INATIVA' : 'ATIVA') as 'ATIVA' | 'INATIVA',
        businessShare: typeof loc.businessShare === 'number' ? loc.businessShare : 100,
      }));
      return sanitized;
    } catch {
      return INITIAL_LOCATIONS;
    }
  },

  saveLocations(locs: WarehouseLocation[]) {
    localStorage.setItem(STORAGE_KEYS.LOCATIONS, JSON.stringify(locs));
  },

  getActiveLocationId(): string {
    return localStorage.getItem(STORAGE_KEYS.ACTIVE_LOCATION) || 'loc-all';
  },

  setActiveLocationId(id: string) {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_LOCATION, id);
  },

  getOperator(): string {
    return localStorage.getItem(STORAGE_KEYS.CURRENT_OPERATOR) || 'Chef / Estoquista';
  },

  setOperator(name: string) {
    localStorage.setItem(STORAGE_KEYS.CURRENT_OPERATOR, name);
  },

  getCategories(): string[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
      const stored = raw ? JSON.parse(raw) : null;
      const items = this.getItems();
      const itemCats = (items || []).map(i => i.category).filter(Boolean);

      if (stored && Array.isArray(stored) && stored.length > 0) {
        return Array.from<string>(new Set<string>([...stored, ...itemCats]));
      }

      const initial = Array.from<string>(new Set<string>([...DEFAULT_CATEGORIES, ...itemCats]));
      this.saveCategories(initial);
      return initial;
    } catch {
      return DEFAULT_CATEGORIES;
    }
  },

  saveCategories(categories: string[]) {
    const sanitized = Array.from<string>(new Set<string>(categories.map(c => c.trim()).filter(Boolean)));
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(sanitized));
  },

  addCategory(newCategory: string): string[] {
    const trimmed = newCategory.trim();
    if (!trimmed) return this.getCategories();
    const current = this.getCategories();
    if (current.some(c => c.toLowerCase() === trimmed.toLowerCase())) {
      return current;
    }
    const updated = [...current, trimmed];
    this.saveCategories(updated);
    return updated;
  },

  renameCategory(oldName: string, newName: string): { categories: string[]; items: InventoryItem[] } {
    const trimmedNew = newName.trim();
    if (!trimmedNew || trimmedNew === oldName) {
      return { categories: this.getCategories(), items: this.getItems() };
    }

    const currentCats = this.getCategories();
    const updatedCats = currentCats.map(c => c === oldName ? trimmedNew : c);
    if (!updatedCats.includes(trimmedNew)) {
      updatedCats.push(trimmedNew);
    }
    const uniqueCats: string[] = Array.from<string>(new Set<string>(updatedCats));
    this.saveCategories(uniqueCats);

    const currentItems = this.getItems();
    const updatedItems = currentItems.map(item => {
      if (item.category === oldName) {
        return {
          ...item,
          category: trimmedNew,
          updatedAt: new Date().toISOString()
        };
      }
      return item;
    });
    this.saveItems(updatedItems);

    return { categories: uniqueCats, items: updatedItems };
  },

  deleteCategory(categoryToDelete: string, fallbackCategory = 'Outros'): { categories: string[]; items: InventoryItem[] } {
    const currentCats = this.getCategories();
    const filteredCats = currentCats.filter(c => c !== categoryToDelete);
    if (!filteredCats.includes(fallbackCategory)) {
      filteredCats.push(fallbackCategory);
    }
    this.saveCategories(filteredCats);

    const currentItems = this.getItems();
    const updatedItems = currentItems.map(item => {
      if (item.category === categoryToDelete) {
        return {
          ...item,
          category: fallbackCategory,
          updatedAt: new Date().toISOString()
        };
      }
      return item;
    });
    this.saveItems(updatedItems);

    return { categories: filteredCats, items: updatedItems };
  },

  resetToDefault() {
    this.saveItems(INITIAL_ITEMS);
    this.saveMovements(INITIAL_MOVEMENTS);
    this.saveLocations(INITIAL_LOCATIONS);
    this.saveBrands(INITIAL_BRANDS);
    this.saveDivisions(INITIAL_DIVISIONS);
    this.saveNetworkGroups(INITIAL_NETWORK_GROUPS);
    this.saveCategories(DEFAULT_CATEGORIES);
    this.setActiveLocationId('loc-all');
  },

  // Export inventory to CSV
  exportItemsToCsv(items: InventoryItem[], locations: WarehouseLocation[]) {
    const locMap = new Map(locations.map(l => [l.id, l.name]));
    const headers = [
      'ID', 'SKU', 'Codigo_Barras', 'Nome', 'Categoria', 'Tipo_Insumo', 'Unidade',
      'Validade', 'Lote', 'Condicao_Armazenamento',
      'Preco_Custo', 'Preco_Venda', 'Estoque_Minimo', 'Estoque_Maximo',
      'Estoque_Total', 'Fornecedor', 'Setor_Prateleira', 'Data_Atualizacao'
    ];

    const rows = items.map(item => {
      const totalStock = (Object.values(item.stocks) as number[]).reduce((a, b) => a + b, 0);
      return [
        `"${item.id}"`,
        `"${item.sku}"`,
        `"${item.barcode}"`,
        `"${item.name.replace(/"/g, '""')}"`,
        `"${item.category}"`,
        `"${item.itemType || 'INSUMO'}"`,
        `"${item.unit}"`,
        `"${item.expirationDate || ''}"`,
        `"${item.batchNumber || ''}"`,
        `"${item.storageCondition || 'SECO'}"`,
        item.costPrice.toFixed(2),
        item.salePrice.toFixed(2),
        item.minStock,
        item.maxStock,
        totalStock,
        `"${item.supplier.replace(/"/g, '""')}"`,
        `"${item.shelfLocation || ''}"`,
        `"${item.updatedAt}"`
      ].join(';');
    });

    const csvContent = '\uFEFF' + [headers.join(';'), ...rows].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `resto_stockflow_inventario_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  },

  // Export movements to CSV
  exportMovementsToCsv(movements: StockMovement[], locations: WarehouseLocation[]) {
    const locMap = new Map(locations.map(l => [l.id, l.name]));
    const headers = [
      'Data_Hora', 'Tipo', 'SKU', 'Produto', 'Quantidade',
      'Setor_Restaurante', 'Estoque_Anterior', 'Estoque_Novo', 'Operador', 'Motivo', 'Documento'
    ];

    const rows = movements.map(m => {
      const locName = locMap.get(m.locationId) || m.locationId;
      return [
        `"${m.timestamp}"`,
        `"${m.type}"`,
        `"${m.itemSku}"`,
        `"${m.itemName.replace(/"/g, '""')}"`,
        m.quantity,
        `"${locName}"`,
        m.previousStock,
        m.newStock,
        `"${m.operator}"`,
        `"${(m.reason || '').replace(/"/g, '""')}"`,
        `"${m.documentNumber || ''}"`
      ].join(';');
    });

    const csvContent = '\uFEFF' + [headers.join(';'), ...rows].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `resto_stockflow_movimentacoes_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};
