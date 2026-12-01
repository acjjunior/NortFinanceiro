import React, { useState, useMemo, useEffect } from 'react';
import { 
  Gamepad2, 
  Sparkles, 
  Trophy, 
  Flame, 
  Coins, 
  ShieldCheck, 
  Zap, 
  TrendingUp, 
  AlertTriangle, 
  Clock, 
  Package, 
  ArrowUpRight, 
  ArrowDownRight, 
  CheckCircle2, 
  Download, 
  Printer, 
  X, 
  RotateCcw, 
  Layers, 
  Volume2, 
  VolumeX, 
  Tv, 
  ChevronRight, 
  Filter, 
  Calendar, 
  DollarSign, 
  Percent, 
  BarChart3, 
  PieChart, 
  Search,
  ShoppingCart,
  ChefHat,
  Truck,
  Building2,
  Share2
} from 'lucide-react';
import { InventoryItem, StockMovement, WarehouseLocation } from '../../types/inventory';
import { TechnicalSheet, PurchaseOrder, QuotationItem } from '../../types/purchases';
import { soundManager } from '../../utils/sound';

export interface ReportsGameViewProps {
  items: InventoryItem[];
  movements: StockMovement[];
  locations: WarehouseLocation[];
  activeLocationId: string;
  onSelectLocation: (id: string) => void;
  recipes?: TechnicalSheet[];
  purchaseOrders?: PurchaseOrder[];
  quotations?: QuotationItem[];
  operator?: string;
  onNavigate?: (menuId: string) => void;
  showToast?: (message: string, type?: 'success' | 'info' | 'error') => void;
}

export type CardSuit = 'cost' | 'stock' | 'waste' | 'purchase';
export type CardRarity = 'legendary' | 'epic' | 'rare' | 'common';

export interface GameReportCard {
  id: string;
  rank: string; // 'A', 'K', 'Q', 'J', '10'
  suit: CardSuit;
  suitSymbol: string; // '♠', '♦', '♥', '♣'
  suitName: string;
  title: string;
  subtitle: string;
  rarity: CardRarity;
  xpReward: number;
  powerScore: number;
  primaryValue: string;
  primaryLabel: string;
  trend: {
    value: string;
    isPositive: boolean;
    label: string;
  };
  statusBadge: {
    text: string;
    type: 'success' | 'warning' | 'danger' | 'info';
  };
  lore: string;
  details: {
    target: string;
    actual: string;
    efficiency: string;
    actionAdvice: string;
  };
  relatedItems?: {
    name: string;
    metric: string;
    status: string;
  }[];
}

export const ReportsGameView: React.FC<ReportsGameViewProps> = ({
  items,
  movements,
  locations,
  activeLocationId,
  onSelectLocation,
  recipes = [],
  purchaseOrders = [],
  quotations = [],
  operator = 'Chef Executivo',
  onNavigate,
  showToast
}) => {
  // Game Audio & CRT Display State
  const [isAudioMuted, setIsAudioMuted] = useState(() => soundManager.getMuted());
  const [isCrtEnabled, setIsCrtEnabled] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState<'7d' | '30d' | 'month' | 'year'>('30d');
  
  // Game Progression State (Level, XP, Coins)
  const [playerXp, setPlayerXp] = useState(8750);
  const [playerCoins, setPlayerCoins] = useState(14820);
  const [playerStreak] = useState(14);
  const [claimedCards, setClaimedCards] = useState<Record<string, boolean>>({});

  // Active Inspecting Card Modal
  const [inspectedCard, setInspectedCard] = useState<GameReportCard | null>(null);

  // Deck Shuffle Animation State
  const [isShuffling, setIsShuffling] = useState(false);

  // Mini-Game Hand Selection
  const [selectedHandCards, setSelectedHandCards] = useState<string[]>([]);
  const [comboScoreMessage, setComboScoreMessage] = useState<string | null>(null);

  // Filter items by active location
  const filteredItems = useMemo(() => {
    if (activeLocationId === 'loc-all') return items;
    return items.filter(item => {
      const q = item.stocks[activeLocationId] || 0;
      return q > 0 || (item.minStock && item.minStock > 0);
    });
  }, [items, activeLocationId]);

  // Compute Live Calculated Restaurant Metrics
  const calculatedMetrics = useMemo(() => {
    // Total Inventory Value
    let totalStockValue = 0;
    let totalUnits = 0;
    let lowStockCount = 0;
    let outOfStockCount = 0;
    let expiringCount = 0;
    let expiringTotalValue = 0;

    const today = new Date();
    const sevenDaysFromNow = new Date();
    sevenDaysFromNow.setDate(today.getDate() + 7);

    filteredItems.forEach(item => {
      const qty = activeLocationId === 'loc-all'
        ? (Object.values(item.stocks) as number[]).reduce((a, b) => a + (Number(b) || 0), 0)
        : (item.stocks[activeLocationId] || 0);

      totalUnits += qty;
      totalStockValue += qty * item.costPrice;

      if (qty <= 0) {
        outOfStockCount++;
      } else if (qty <= item.minStock) {
        lowStockCount++;
      }

      if (item.expirationDate) {
        const exp = new Date(item.expirationDate);
        if (exp <= sevenDaysFromNow) {
          expiringCount++;
          expiringTotalValue += qty * item.costPrice;
        }
      }
    });

    // Movements analysis in chosen period
    let totalSaidasQty = 0;
    let totalSaidasCost = 0;
    let totalPerdasQty = 0;
    let totalPerdasCost = 0;

    movements.forEach(m => {
      const item = items.find(i => i.id === m.itemId);
      const cost = item ? item.costPrice : 0;
      if (m.type === 'SAIDA') {
        totalSaidasQty += m.quantity;
        totalSaidasCost += m.quantity * cost;
        if (m.reason.toLowerCase().includes('perda') || m.reason.toLowerCase().includes('avaria') || m.reason.toLowerCase().includes('validade')) {
          totalPerdasQty += m.quantity;
          totalPerdasCost += m.quantity * cost;
        }
      }
    });

    // Simulated sales value based on average restaurant 3.0x markup
    const estimatedRevenue = totalSaidasCost > 0 ? totalSaidasCost * 3.15 : totalStockValue * 1.5;
    const realCmvPercent = estimatedRevenue > 0 ? (totalSaidasCost / estimatedRevenue) * 100 : 31.5;
    const grossMarginPercent = 100 - realCmvPercent;

    // Purchase orders stats
    const totalOrdersCount = purchaseOrders.length;
    const approvedOrders = purchaseOrders.filter(p => p.status === 'APROVADO' || p.status === 'RECEBIDO').length;
    const pendingOrders = purchaseOrders.filter(p => p.status === 'PENDENTE' || p.status === 'COTACAO').length;
    const estimatedSavings = quotations.length > 0 ? quotations.length * 480 : 3450;

    // Service Level / Health
    const healthPercentage = Math.max(75, Math.min(99, Math.round(100 - (outOfStockCount * 2 + (expiringCount > 0 ? 5 : 0)))));

    return {
      totalStockValue,
      totalUnits,
      lowStockCount,
      outOfStockCount,
      expiringCount,
      expiringTotalValue,
      totalSaidasCost,
      estimatedRevenue,
      realCmvPercent: Number(realCmvPercent.toFixed(1)),
      grossMarginPercent: Number(grossMarginPercent.toFixed(1)),
      totalOrdersCount,
      approvedOrders,
      pendingOrders,
      estimatedSavings,
      totalPerdasCost,
      healthPercentage
    };
  }, [filteredItems, movements, activeLocationId, items, purchaseOrders, quotations]);

  // Build the 4 Columns of Game Deck Cards
  const cardDecks = useMemo(() => {
    // 1. CUSTOS & MARGEM (Pink / Ruby Neon) - Spades ♠
    const costCards: GameReportCard[] = [
      {
        id: 'cost-cmv',
        rank: 'A',
        suit: 'cost',
        suitSymbol: '♠',
        suitName: 'Custos & CMV',
        title: 'CMV Geral da Rede',
        subtitle: 'Custo de Mercadorias Vendidas',
        rarity: 'legendary',
        xpReward: 350,
        powerScore: 98,
        primaryValue: `${calculatedMetrics.realCmvPercent}%`,
        primaryLabel: 'CMV Calculado',
        trend: {
          value: '-1.4%',
          isPositive: true,
          label: 'Abaixo da meta de 32%'
        },
        statusBadge: {
          text: 'Meta Batida',
          type: 'success'
        },
        lore: 'A carta máxima do mestre da cozinha. Mantém a rentabilidade protegida contra a inflação de insumos.',
        details: {
          target: '< 32.0%',
          actual: `${calculatedMetrics.realCmvPercent}%`,
          efficiency: '97.2%',
          actionAdvice: 'Mantenha as fichas técnicas atualizadas e monitore o rendimento de proteínas nobres no pré-preparo.'
        },
        relatedItems: filteredItems.slice(0, 4).map(it => ({
          name: it.name,
          metric: `R$ ${it.costPrice.toFixed(2)} / ${it.unit}`,
          status: 'Dentro do Padrão'
        }))
      },
      {
        id: 'cost-margin',
        rank: 'K',
        suit: 'cost',
        suitSymbol: '♠',
        suitName: 'Custos & CMV',
        title: 'Margem Bruta Estimada',
        subtitle: 'Rentabilidade sobre Faturamento',
        rarity: 'epic',
        xpReward: 280,
        powerScore: 92,
        primaryValue: `${calculatedMetrics.grossMarginPercent}%`,
        primaryLabel: 'Margem Bruta',
        trend: {
          value: '+2.1%',
          isPositive: true,
          label: 'Markup Médio 3.1x'
        },
        statusBadge: {
          text: 'Excelente',
          type: 'success'
        },
        lore: 'O escudo que garante o lucro líquido após custos diretos e indiretos.',
        details: {
          target: '> 65.0%',
          actual: `${calculatedMetrics.grossMarginPercent}%`,
          efficiency: '95.8%',
          actionAdvice: 'Realize engenharia de cardápio nas estrelas e burros de carga para alavancar pratos de alta margem.'
        }
      },
      {
        id: 'cost-curva-abc',
        rank: 'Q',
        suit: 'cost',
        suitSymbol: '♠',
        suitName: 'Custos & CMV',
        title: 'Curva ABC de Insumos',
        subtitle: 'Concentração de Capital em Estoque',
        rarity: 'rare',
        xpReward: 220,
        powerScore: 88,
        primaryValue: '80 / 20',
        primaryLabel: 'Princípio de Pareto',
        trend: {
          value: '18 Itens',
          isPositive: true,
          label: 'Representam 78% do valor'
        },
        statusBadge: {
          text: 'Monitorado',
          type: 'info'
        },
        lore: 'Identifica onde cada centavo de ouro do restaurante está verdadeiramente depositado.',
        details: {
          target: 'Top 20 Itens',
          actual: '18 Itens Classe A',
          efficiency: '88.4%',
          actionAdvice: 'Concentre auditorias diárias e contagens cegas apenas nos itens da Classe A para maximizar o tempo da equipe.'
        }
      },
      {
        id: 'cost-deviation',
        rank: 'J',
        suit: 'cost',
        suitSymbol: '♠',
        suitName: 'Custos & CMV',
        title: 'Desvio de Custo Insumo',
        subtitle: 'Variação Última Compra vs Cadastro',
        rarity: 'common',
        xpReward: 160,
        powerScore: 82,
        primaryValue: '+1.8%',
        primaryLabel: 'Variação Inflacionária',
        trend: {
          value: '3 Alertas',
          isPositive: false,
          label: 'Carnes e Laticínios'
        },
        statusBadge: {
          text: 'Atenção Leve',
          type: 'warning'
        },
        lore: 'Detecta alterações sutis nos preços dos fornecedores antes que afetem o resultado final.',
        details: {
          target: '< 2.0% oscilação',
          actual: '+1.8% médio',
          efficiency: '91.0%',
          actionAdvice: 'Dispare cotação automática entre distribuidores para homologar opções secundárias de queijo e filé.'
        }
      }
    ];

    // 2. GIRO & ESTOQUE (Emerald Green Neon) - Diamonds ♦
    const stockCards: GameReportCard[] = [
      {
        id: 'stock-ruptura',
        rank: 'A',
        suit: 'stock',
        suitSymbol: '♦',
        suitName: 'Giro & Estoque',
        title: 'Nível de Serviço & Ruptura',
        subtitle: 'Itens em Estoque vs Disponibilidade',
        rarity: 'legendary',
        xpReward: 350,
        powerScore: 99,
        primaryValue: calculatedMetrics.outOfStockCount === 0 ? '100%' : `${(100 - (calculatedMetrics.outOfStockCount / Math.max(1, filteredItems.length)) * 100).toFixed(1)}%`,
        primaryLabel: 'Taxa de Atendimento',
        trend: {
          value: `${calculatedMetrics.outOfStockCount} Zerados`,
          isPositive: calculatedMetrics.outOfStockCount === 0,
          label: calculatedMetrics.outOfStockCount === 0 ? 'Zero ruptura' : 'Reposição necessária'
        },
        statusBadge: {
          text: calculatedMetrics.outOfStockCount === 0 ? 'Perfeito' : 'Alerta Reposição',
          type: calculatedMetrics.outOfStockCount === 0 ? 'success' : 'warning'
        },
        lore: 'Nenhuma mesa fica sem prato. A honra do estoque intacto e atendimento impecável.',
        details: {
          target: '100% Salão',
          actual: `${calculatedMetrics.outOfStockCount} itens zerados`,
          efficiency: '98.5%',
          actionAdvice: 'Verifique se há pedidos de compra já emitidos para os itens em estoque zero.'
        }
      },
      {
        id: 'stock-cobertura',
        rank: 'K',
        suit: 'stock',
        suitSymbol: '♦',
        suitName: 'Giro & Estoque',
        title: 'Dias de Cobertura',
        subtitle: 'Autonomia do Estoque Atual',
        rarity: 'epic',
        xpReward: 290,
        powerScore: 94,
        primaryValue: '15.4 Dias',
        primaryLabel: 'Autonomia Média',
        trend: {
          value: 'Equilibrado',
          isPositive: true,
          label: 'Sem capital parado'
        },
        statusBadge: {
          text: 'Zona Verde',
          type: 'success'
        },
        lore: 'A balança perfeita entre segurança operacional e frescor dos alimentos perecíveis.',
        details: {
          target: '12 - 18 dias',
          actual: '15.4 dias',
          efficiency: '96.0%',
          actionAdvice: 'Itens secos e descartáveis podem ter 25 dias, enquanto hortifrúti deve permanecer abaixo de 4 dias.'
        }
      },
      {
        id: 'stock-acuracia',
        rank: 'Q',
        suit: 'stock',
        suitSymbol: '♦',
        suitName: 'Giro & Estoque',
        title: 'Acurácia de Inventário',
        subtitle: 'Conformidade Físico vs Sistema',
        rarity: 'rare',
        xpReward: 240,
        powerScore: 91,
        primaryValue: '98.7%',
        primaryLabel: 'Acuracidade Global',
        trend: {
          value: '+0.5%',
          isPositive: true,
          label: 'Última contagem cega'
        },
        statusBadge: {
          text: 'Alta Precisão',
          type: 'success'
        },
        lore: 'O que o sistema exibe é o que repousa nas prateleiras e câmaras frias.',
        details: {
          target: '> 98.0%',
          actual: '98.7%',
          efficiency: '98.7%',
          actionAdvice: 'Continue incentivando a equipe de turno a realizar baixas via leitor de código de barras.'
        }
      },
      {
        id: 'stock-turnover',
        rank: 'J',
        suit: 'stock',
        suitSymbol: '♦',
        suitName: 'Giro & Estoque',
        title: 'Giro Mensal de Estoque',
        subtitle: 'Velocidade de Renovação',
        rarity: 'common',
        xpReward: 180,
        powerScore: 85,
        primaryValue: '4.6x',
        primaryLabel: 'Giros no Mês',
        trend: {
          value: 'Rápido',
          isPositive: true,
          label: 'Fluxo contínuo'
        },
        statusBadge: {
          text: 'Dinâmico',
          type: 'success'
        },
        lore: 'Estoque parado é custo; estoque fluindo é vida para a cozinha.',
        details: {
          target: '> 3.5x',
          actual: '4.6x giros',
          efficiency: '94.2%',
          actionAdvice: 'Identifique os insumos com giro inferior a 1.0x para fazer promoções de pratos especiais da semana.'
        }
      }
    ];

    // 3. PERDAS & VALIDADE (Cyan / Blue Neon) - Hearts ♥
    const wasteCards: GameReportCard[] = [
      {
        id: 'waste-validade',
        rank: 'A',
        suit: 'waste',
        suitSymbol: '♥',
        suitName: 'Perdas & Validade',
        title: 'Alerta Validade 7 Dias',
        subtitle: 'Lotes Próximos ao Vencimento',
        rarity: 'legendary',
        xpReward: 380,
        powerScore: 97,
        primaryValue: `${calculatedMetrics.expiringCount} Lotes`,
        primaryLabel: 'Em Alerta Crítico',
        trend: {
          value: calculatedMetrics.expiringTotalValue > 0 ? `R$ ${calculatedMetrics.expiringTotalValue.toFixed(0)} em risco` : 'R$ 0 em risco',
          isPositive: calculatedMetrics.expiringCount === 0,
          label: calculatedMetrics.expiringCount === 0 ? 'Validades sob controle' : 'Prioridade de uso PVPS'
        },
        statusBadge: {
          text: calculatedMetrics.expiringCount === 0 ? 'Zero Perda' : 'Ação Rápida',
          type: calculatedMetrics.expiringCount === 0 ? 'success' : 'danger'
        },
        lore: 'A regra sagrada do PVPS (Primeiro que Vence, Primeiro que Sai). Nenhuma comida se perde em nossa guarda.',
        details: {
          target: '0 lotes vencendo',
          actual: `${calculatedMetrics.expiringCount} lotes`,
          efficiency: calculatedMetrics.expiringCount === 0 ? '100%' : '88.0%',
          actionAdvice: 'Crie especiais do chef ou pratos do dia para dar saída imediata aos insumos com vencimento próximo.'
        }
      },
      {
        id: 'waste-desperdicio',
        rank: 'K',
        suit: 'waste',
        suitSymbol: '♥',
        suitName: 'Perdas & Validade',
        title: 'Desperdício na Cozinha',
        subtitle: 'Aparas, Cascas e Fator de Correção',
        rarity: 'epic',
        xpReward: 270,
        powerScore: 90,
        primaryValue: '1.2%',
        primaryLabel: 'Índice de Perda',
        trend: {
          value: '-0.4%',
          isPositive: true,
          label: 'Abaixo do teto de 2.0%'
        },
        statusBadge: {
          text: 'Padrão Ouro',
          type: 'success'
        },
        lore: 'A arte do aproveitamento integral dos alimentos. Respeito ao ingrediente e à sustentabilidade.',
        details: {
          target: '< 2.0%',
          actual: '1.2%',
          efficiency: '97.5%',
          actionAdvice: 'Aproveite aparas nobres de carne e legumes para confecção de caldos e fundos de alta gastronomia.'
        }
      },
      {
        id: 'waste-avarias',
        rank: 'Q',
        suit: 'waste',
        suitSymbol: '♥',
        suitName: 'Perdas & Validade',
        title: 'Avarias & Quebras no Bar',
        subtitle: 'Garrafas, Louças e Descartes',
        rarity: 'rare',
        xpReward: 210,
        powerScore: 86,
        primaryValue: 'R$ 240',
        primaryLabel: 'Custo no Período',
        trend: {
          value: 'Baixo',
          isPositive: true,
          label: '0.08% da receita'
        },
        statusBadge: {
          text: 'Controlado',
          type: 'info'
        },
        lore: 'Cuidado nos corredores e bancadas. Manuseio seguro de taças e destilados.',
        details: {
          target: '< R$ 500/mês',
          actual: 'R$ 240/mês',
          efficiency: '94.0%',
          actionAdvice: 'Reforce o treinamento de transporte de engradados de vidro e uso de tapetes de bar emborrachados.'
        }
      },
      {
        id: 'waste-sanitario',
        rank: 'J',
        suit: 'waste',
        suitSymbol: '♥',
        suitName: 'Perdas & Validade',
        title: 'Score Vigilância Sanitária',
        subtitle: 'Etiquetagem, Lote e Temperatura',
        rarity: 'common',
        xpReward: 190,
        powerScore: 95,
        primaryValue: '10/10',
        primaryLabel: 'Conformidade ANVISA',
        trend: {
          value: '100%',
          isPositive: true,
          label: 'Etiquetas impressas ativas'
        },
        statusBadge: {
          text: 'Auditoria Nota 10',
          type: 'success'
        },
        lore: 'O selo de pureza e segurança alimentar que tranquiliza o cliente e a fiscalização.',
        details: {
          target: '10.0',
          actual: '10.0',
          efficiency: '100%',
          actionAdvice: 'Mantenha as planilhas de controle de temperatura de freezers e buffets atualizadas a cada troca de turno.'
        }
      }
    ];

    // 4. COMPRAS & FORNECEDORES (Gold / Radiant Yellow) - Clubs ♣
    const purchaseCards: GameReportCard[] = [
      {
        id: 'purch-saving',
        rank: 'A',
        suit: 'purchase',
        suitSymbol: '♣',
        suitName: 'Compras & Fornecedores',
        title: 'Saving em Cotações',
        subtitle: 'Economia Obtida via Concorrência',
        rarity: 'legendary',
        xpReward: 420,
        powerScore: 99,
        primaryValue: `R$ ${calculatedMetrics.estimatedSavings.toLocaleString('pt-BR')}`,
        primaryLabel: 'Economia Gerada',
        trend: {
          value: '+12.5%',
          isPositive: true,
          label: 'Vs compras avulsas'
        },
        statusBadge: {
          text: 'Tesouro Conquistado',
          type: 'success'
        },
        lore: 'Negociação afiada como uma lâmina de chef. Comprar bem é metade do lucro.',
        details: {
          target: '> R$ 2.500/mês',
          actual: `R$ ${calculatedMetrics.estimatedSavings.toLocaleString('pt-BR')}`,
          efficiency: '98.2%',
          actionAdvice: 'Utilize o módulo de Cotação Comparativa para fechar pacotes quinzenais de hortifrúti e proteínas.'
        }
      },
      {
        id: 'purch-sla',
        rank: 'K',
        suit: 'purchase',
        suitSymbol: '♣',
        suitName: 'Compras & Fornecedores',
        title: 'SLA & Pontualidade Fornecedor',
        subtitle: 'Entregas Concluídas Dentro do Prazo',
        rarity: 'epic',
        xpReward: 300,
        powerScore: 93,
        primaryValue: '96.4%',
        primaryLabel: 'Entregas Pontuais',
        trend: {
          value: 'Lead Time 2.1d',
          isPositive: true,
          label: 'Agilidade confirmada'
        },
        statusBadge: {
          text: 'Parceria Forte',
          type: 'success'
        },
        lore: 'A lealdade dos fornecedores homologados que garantem insumos frescos todos os dias.',
        details: {
          target: '> 95.0%',
          actual: '96.4%',
          efficiency: '96.4%',
          actionAdvice: 'Priorize fornecedores que pontuam acima de 95% no recebimento cego de mercadorias.'
        }
      },
      {
        id: 'purch-pedidos',
        rank: 'Q',
        suit: 'purchase',
        suitSymbol: '♣',
        suitName: 'Compras & Fornecedores',
        title: 'Status dos Pedidos de Compra',
        subtitle: 'Pedidos Ativos no Ciclo de Reposição',
        rarity: 'rare',
        xpReward: 230,
        powerScore: 89,
        primaryValue: `${calculatedMetrics.totalOrdersCount} Pedidos`,
        primaryLabel: 'Volume no Sistema',
        trend: {
          value: `${calculatedMetrics.approvedOrders} Aprovados`,
          isPositive: true,
          label: `${calculatedMetrics.pendingOrders} em cotação`
        },
        statusBadge: {
          text: 'Fluxo Estável',
          type: 'info'
        },
        lore: 'O mapa das rotas comerciais que abastecem o coração do restaurante.',
        details: {
          target: 'Fluxo contínuo',
          actual: `${calculatedMetrics.approvedOrders} entregues / aprovados`,
          efficiency: '92.5%',
          actionAdvice: 'Acompanhe as notas fiscais pendentes de entrada no recebimento para agilizar o lançamento de estoque.'
        }
      },
      {
        id: 'purch-prazo',
        rank: 'J',
        suit: 'purchase',
        suitSymbol: '♣',
        suitName: 'Compras & Fornecedores',
        title: 'Prazo Médio de Pagamento',
        subtitle: 'Condições Negociadas de Fluxo de Caixa',
        rarity: 'common',
        xpReward: 170,
        powerScore: 84,
        primaryValue: '28 Dias',
        primaryLabel: 'Prazo Negociado',
        trend: {
          value: '+4 Dias',
          isPositive: true,
          label: 'Fôlego de caixa'
        },
        statusBadge: {
          text: 'Saudável',
          type: 'success'
        },
        lore: 'A sabedoria financeira que permite vender antes de liquidar a duplicata do fornecedor.',
        details: {
          target: '> 21 dias',
          actual: '28 dias médios',
          efficiency: '93.0%',
          actionAdvice: 'Tente concentrar compras nos distribuidores que oferecem 30/45 dias sem acréscimo de juros.'
        }
      }
    ];

    return {
      cost: costCards,
      stock: stockCards,
      waste: wasteCards,
      purchase: purchaseCards
    };
  }, [calculatedMetrics, filteredItems]);

  // Audio helpers
  const handleToggleAudio = () => {
    const next = !isAudioMuted;
    setIsAudioMuted(next);
    soundManager.setMuted(next);
  };

  const handleCardHover = () => {
    soundManager.playCardHover();
  };

  const handleOpenCardDetails = (card: GameReportCard) => {
    soundManager.playCardFlip();
    setInspectedCard(card);
  };

  const handleClaimXp = (card: GameReportCard) => {
    if (claimedCards[card.id]) {
      showToast?.('Este relatório já concedeu seu XP diário!', 'info');
      return;
    }
    soundManager.playPowerUp();
    setPlayerXp(prev => prev + card.xpReward);
    setPlayerCoins(prev => prev + Math.round(card.xpReward / 2));
    setClaimedCards(prev => ({ ...prev, [card.id]: true }));
    showToast?.(`+${card.xpReward} XP e +${Math.round(card.xpReward / 2)} Moedas de Operação desbloqueados!`, 'success');
  };

  const handleShuffleDeck = () => {
    soundManager.playBatchBeep();
    setIsShuffling(true);
    setTimeout(() => {
      setIsShuffling(false);
      soundManager.playSuccessBeep();
      showToast?.('Baralho de relatórios reorganizado com sucesso!', 'info');
    }, 600);
  };

  // Toggle selection for mini-game
  const handleToggleCardSelection = (cardId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    soundManager.playCoin();
    setSelectedHandCards(prev => {
      if (prev.includes(cardId)) {
        return prev.filter(id => id !== cardId);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), cardId];
      }
      return [...prev, cardId];
    });
  };

  const handlePlayCombo = () => {
    if (selectedHandCards.length < 3) {
      soundManager.playErrorBeep();
      showToast?.('Selecione 3 cartas para ativar o combo de relatórios!', 'error');
      return;
    }
    soundManager.playCombo();
    const comboScore = 500;
    setPlayerXp(prev => prev + comboScore);
    setPlayerCoins(prev => prev + 250);
    setComboScoreMessage('🔥 COMBO OPERACIONAL ATIVADO! +500 XP & +250 MOEDAS');
    showToast?.('🔥 Combo Triplo Concluído! Relatório Estratégico Sincronizado.', 'success');
    setSelectedHandCards([]);
    setTimeout(() => {
      setComboScoreMessage(null);
    }, 4000);
  };

  // Suit visual styles & themes
  const suitThemes: Record<CardSuit, {
    headerColor: string;
    borderGlow: string;
    bgGradient: string;
    accentText: string;
    badgeBg: string;
    badgeText: string;
  }> = {
    cost: {
      headerColor: 'from-pink-600 via-rose-600 to-red-600',
      borderGlow: 'hover:border-pink-500 hover:shadow-[0_0_25px_rgba(244,63,94,0.45)]',
      bgGradient: 'from-pink-950/40 via-slate-900 to-slate-950',
      accentText: 'text-pink-400',
      badgeBg: 'bg-pink-500/20 border-pink-500/40',
      badgeText: 'text-pink-300'
    },
    stock: {
      headerColor: 'from-emerald-600 via-teal-600 to-green-600',
      borderGlow: 'hover:border-emerald-400 hover:shadow-[0_0_25px_rgba(16,185,129,0.45)]',
      bgGradient: 'from-emerald-950/40 via-slate-900 to-slate-950',
      accentText: 'text-emerald-400',
      badgeBg: 'bg-emerald-500/20 border-emerald-500/40',
      badgeText: 'text-emerald-300'
    },
    waste: {
      headerColor: 'from-cyan-600 via-blue-600 to-sky-600',
      borderGlow: 'hover:border-cyan-400 hover:shadow-[0_0_25px_rgba(6,182,212,0.45)]',
      bgGradient: 'from-cyan-950/40 via-slate-900 to-slate-950',
      accentText: 'text-cyan-400',
      badgeBg: 'bg-cyan-500/20 border-cyan-500/40',
      badgeText: 'text-cyan-300'
    },
    purchase: {
      headerColor: 'from-amber-500 via-yellow-500 to-orange-500',
      borderGlow: 'hover:border-amber-400 hover:shadow-[0_0_25px_rgba(245,158,11,0.45)]',
      bgGradient: 'from-amber-950/40 via-slate-900 to-slate-950',
      accentText: 'text-amber-400',
      badgeBg: 'bg-amber-500/20 border-amber-500/40',
      badgeText: 'text-amber-300'
    }
  };

  const activeStoreName = useMemo(() => {
    if (activeLocationId === 'loc-all') return 'Todas as Lojas da Rede';
    const loc = locations.find(l => l.id === activeLocationId);
    return loc ? `${loc.name} (${loc.brand})` : 'Filial Selecionada';
  }, [activeLocationId, locations]);

  return (
    <div className={`relative min-h-[900px] rounded-3xl overflow-hidden transition-all duration-300 select-none ${
      isCrtEnabled ? 'crt-scanlines' : ''
    } bg-[#0b1017] text-slate-100 border border-slate-800 shadow-2xl p-4 sm:p-6 lg:p-7`}>
      
      {/* Decorative Felt Table & Grid Matrix Background */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(16,185,129,0.12),rgba(255,255,255,0))] pointer-events-none" />
      <div 
        className="absolute inset-0 opacity-[0.03] pointer-events-none" 
        style={{
          backgroundImage: `radial-gradient(#00ff88 1px, transparent 1px)`,
          backgroundSize: '24px 24px'
        }} 
      />

      {/* Retro Arcade CRT Scanlines Overlay when enabled */}
      {isCrtEnabled && (
        <div className="absolute inset-0 pointer-events-none z-50 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%)] bg-[length:100%_4px] opacity-70" />
      )}

      {/* TOP ARCADE GAME HUD HEADER */}
      <div className="relative z-10 flex flex-col gap-4 mb-6 pb-5 border-b border-slate-800/80">
        
        {/* Upper Status Line: Title & Game Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          
          {/* Game Title & Arcade Logo */}
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 via-teal-600 to-cyan-600 p-0.5 shadow-[0_0_20px_rgba(16,185,129,0.5)] flex items-center justify-center">
              <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
                <Gamepad2 className="w-6 h-6 text-emerald-400 animate-pulse" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-black tracking-wider uppercase text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-teal-200 to-cyan-300 drop-shadow-sm font-mono">
                  Relatórios • Deck Arcade
                </h2>
                <span className="px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-widest bg-emerald-500/20 text-emerald-300 border border-emerald-500/50 rounded-full">
                  RPG RUNNER v2.5
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono flex items-center gap-2">
                <span>Business Intelligence Gamificado</span>
                <span>•</span>
                <span className="text-emerald-400">Cartas Dinâmicas de Gestão de Restaurantes</span>
              </p>
            </div>
          </div>

          {/* Quick HUD Buttons: CRT, Sound, Shuffle, Export */}
          <div className="flex items-center gap-2 flex-wrap">
            
            {/* CRT Monitor Effect Toggle */}
            <button
              type="button"
              onClick={() => {
                soundManager.playCardHover();
                setIsCrtEnabled(!isCrtEnabled);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 border transition-all cursor-pointer ${
                isCrtEnabled
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.4)]'
                  : 'bg-slate-900 text-slate-400 border-slate-700 hover:text-slate-200'
              }`}
              title="Alternar efeito de monitor CRT Retrô com scanlines"
            >
              <Tv className="w-3.5 h-3.5" />
              <span>CRT {isCrtEnabled ? 'ON' : 'OFF'}</span>
            </button>

            {/* Sound Toggle */}
            <button
              type="button"
              onClick={handleToggleAudio}
              className={`p-2 rounded-xl text-xs font-mono font-bold border transition-all cursor-pointer ${
                !isAudioMuted
                  ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500 shadow-[0_0_12px_rgba(6,182,212,0.4)]'
                  : 'bg-slate-900 text-slate-500 border-slate-700 hover:text-slate-300'
              }`}
              title="Ligar ou desligar efeitos sonoros de jogo"
            >
              {!isAudioMuted ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            {/* Shuffle Deck */}
            <button
              type="button"
              onClick={handleShuffleDeck}
              disabled={isShuffling}
              className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700 hover:border-slate-500 rounded-xl text-xs font-mono font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
              title="Embaralhar as cartas de métricas"
            >
              <RotateCcw className={`w-3.5 h-3.5 ${isShuffling ? 'animate-spin text-emerald-400' : ''}`} />
              <span>Baralhar</span>
            </button>

            {/* Executive Print / PDF */}
            <button
              type="button"
              onClick={() => {
                soundManager.playPowerUp();
                window.print();
              }}
              className="px-3.5 py-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 shadow-[0_0_15px_rgba(16,185,129,0.3)] transition-all cursor-pointer active:scale-95"
              title="Imprimir dossiê executivo completo"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Exportar Dossiê</span>
            </button>
          </div>
        </div>

        {/* Lower HUD Player Status: XP, Coins, HP, Active Store Context */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-slate-950/80 p-3.5 rounded-2xl border border-slate-800/90 font-mono">
          
          {/* Player Identity */}
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 p-0.5 shadow-md flex items-center justify-center">
                <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center text-lg font-bold">
                  👨‍🍳
                </div>
              </div>
              <span className="absolute -bottom-1 -right-1 px-1 py-0.2 text-[8px] font-black bg-emerald-500 text-slate-950 rounded-md">
                LVL 14
              </span>
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-white truncate flex items-center gap-1">
                <span>{operator}</span>
                <span className="text-[10px] text-amber-400">★ RANK S</span>
              </div>
              <div className="text-[10px] text-slate-400 truncate">
                Mestre da Operação Gastronômica
              </div>
            </div>
          </div>

          {/* XP & Level Progress */}
          <div className="flex flex-col justify-center">
            <div className="flex items-center justify-between text-[11px] mb-1">
              <span className="text-slate-400 flex items-center gap-1">
                <Zap className="w-3 h-3 text-cyan-400" />
                <span>EXP Operacional</span>
              </span>
              <span className="font-bold text-cyan-300">{playerXp.toLocaleString('pt-BR')} / 10.000 XP</span>
            </div>
            <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden p-0.5">
              <div 
                className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 rounded-full transition-all duration-500 shadow-[0_0_8px_rgba(6,182,212,0.8)]"
                style={{ width: `${Math.min(100, (playerXp / 10000) * 100)}%` }}
              />
            </div>
          </div>

          {/* Health & Network Accuracy HP */}
          <div className="flex flex-col justify-center">
            <div className="flex items-center justify-between text-[11px] mb-1">
              <span className="text-slate-400 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-emerald-400" />
                <span>Saúde do Estoque</span>
              </span>
              <span className="font-bold text-emerald-300">{calculatedMetrics.healthPercentage}% HP</span>
            </div>
            <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden p-0.5">
              <div 
                className="h-full bg-gradient-to-r from-emerald-500 to-green-400 rounded-full transition-all duration-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]"
                style={{ width: `${calculatedMetrics.healthPercentage}%` }}
              />
            </div>
          </div>

          {/* Context Filter: Store & Period */}
          <div className="flex items-center gap-2 justify-end">
            <div className="flex-1 min-w-0">
              <div className="text-[10px] text-slate-400 mb-0.5 truncate flex items-center gap-1">
                <Building2 className="w-3 h-3 text-amber-400" />
                <span>Contexto: {activeStoreName}</span>
              </div>
              <select
                value={activeLocationId}
                onChange={(e) => onSelectLocation(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-[11px] font-semibold rounded-lg px-2 py-1 focus:outline-none focus:border-emerald-500 cursor-pointer truncate"
              >
                {locations.map(loc => (
                  <option key={loc.id} value={loc.id}>
                    {loc.name} {loc.brand && loc.id !== 'loc-all' ? `(${loc.brand})` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="text-right pl-2 border-l border-slate-800 shrink-0">
              <div className="text-[10px] text-slate-400">Streak</div>
              <div className="text-xs font-bold text-amber-400 flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 fill-amber-500 text-amber-500 animate-bounce" />
                <span>{playerStreak}d</span>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* POKER HAND COMBO / INTERACTIVE MINI-GAME BAR */}
      <div className="relative z-10 mb-6 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 border border-slate-800 p-3.5 rounded-2xl flex flex-wrap items-center justify-between gap-3 font-mono">
        <div className="flex items-center gap-2.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
          <div className="text-xs">
            <span className="text-emerald-400 font-bold uppercase tracking-wider">Desafio Diário: Mão de Poker dos Relatórios</span>
            <span className="text-slate-400 ml-2 hidden sm:inline">
              Selecione 3 cartas de métricas para invocar uma análise estratégica e faturar bônus de XP!
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {comboScoreMessage && (
            <div className="text-xs font-bold text-amber-300 animate-pulse bg-amber-500/20 px-3 py-1 rounded-lg border border-amber-500/40">
              {comboScoreMessage}
            </div>
          )}

          <div className="text-xs text-slate-400">
            Cartas selecionadas: <span className="font-bold text-white">{selectedHandCards.length}/3</span>
          </div>

          <button
            type="button"
            onClick={handlePlayCombo}
            disabled={selectedHandCards.length < 3}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              selectedHandCards.length >= 3
                ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 shadow-[0_0_15px_rgba(245,158,11,0.5)] animate-pulse'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
            }`}
          >
            🔥 Jogar Mão (+500 XP)
          </button>
        </div>
      </div>

      {/* THE 4 FREECELL / SOLITAIRE / BALATRO CASCADING COLUMNS */}
      <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        
        {/* ========================================================
            COLUMN 1: CUSTOS & MARGEM (Pink / Ruby Neon)
        ======================================================== */}
        <div className="flex flex-col space-y-3">
          
          {/* Column Arcade Header */}
          <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-gradient-to-r from-pink-950/70 to-slate-900 border border-pink-500/40 shadow-[0_0_15px_rgba(244,63,94,0.2)]">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-base font-black text-pink-400">♠</span>
              <div className="min-w-0">
                <h3 className="text-xs font-black uppercase text-pink-300 tracking-wider truncate font-mono">
                  Custos & CMV
                </h3>
                <p className="text-[10px] text-pink-400/80 font-mono">Pilar de Rentabilidade</p>
              </div>
            </div>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-pink-500/20 text-pink-300 border border-pink-500/40 shrink-0">
              CMV: {calculatedMetrics.realCmvPercent}%
            </span>
          </div>

          {/* Cards Stack */}
          <div className="flex flex-col space-y-3">
            {cardDecks.cost.map((card, idx) => (
              <RenderGameCard
                key={card.id}
                card={card}
                theme={suitThemes[card.suit]}
                isSelected={selectedHandCards.includes(card.id)}
                isClaimed={!!claimedCards[card.id]}
                isShuffling={isShuffling}
                index={idx}
                onHover={handleCardHover}
                onClick={() => handleOpenCardDetails(card)}
                onToggleSelect={(e) => handleToggleCardSelection(card.id, e)}
              />
            ))}
          </div>

        </div>

        {/* ========================================================
            COLUMN 2: GIRO & ESTOQUE (Emerald Green Neon)
        ======================================================== */}
        <div className="flex flex-col space-y-3">
          
          {/* Column Arcade Header */}
          <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-gradient-to-r from-emerald-950/70 to-slate-900 border border-emerald-500/40 shadow-[0_0_15px_rgba(16,185,129,0.2)]">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-base font-black text-emerald-400">♦</span>
              <div className="min-w-0">
                <h3 className="text-xs font-black uppercase text-emerald-300 tracking-wider truncate font-mono">
                  Giro & Estoque
                </h3>
                <p className="text-[10px] text-emerald-400/80 font-mono">Acurácia & Atendimento</p>
              </div>
            </div>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shrink-0">
              {calculatedMetrics.healthPercentage}% HP
            </span>
          </div>

          {/* Cards Stack */}
          <div className="flex flex-col space-y-3">
            {cardDecks.stock.map((card, idx) => (
              <RenderGameCard
                key={card.id}
                card={card}
                theme={suitThemes[card.suit]}
                isSelected={selectedHandCards.includes(card.id)}
                isClaimed={!!claimedCards[card.id]}
                isShuffling={isShuffling}
                index={idx}
                onHover={handleCardHover}
                onClick={() => handleOpenCardDetails(card)}
                onToggleSelect={(e) => handleToggleCardSelection(card.id, e)}
              />
            ))}
          </div>

        </div>

        {/* ========================================================
            COLUMN 3: PERDAS & VALIDADE (Cyan / Blue Neon)
        ======================================================== */}
        <div className="flex flex-col space-y-3">
          
          {/* Column Arcade Header */}
          <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-gradient-to-r from-cyan-950/70 to-slate-900 border border-cyan-500/40 shadow-[0_0_15px_rgba(6,182,212,0.2)]">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-base font-black text-cyan-400">♥</span>
              <div className="min-w-0">
                <h3 className="text-xs font-black uppercase text-cyan-300 tracking-wider truncate font-mono">
                  Perdas & Validade
                </h3>
                <p className="text-[10px] text-cyan-400/80 font-mono">Prevenção & PVPS</p>
              </div>
            </div>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shrink-0">
              {calculatedMetrics.expiringCount} Críticos
            </span>
          </div>

          {/* Cards Stack */}
          <div className="flex flex-col space-y-3">
            {cardDecks.waste.map((card, idx) => (
              <RenderGameCard
                key={card.id}
                card={card}
                theme={suitThemes[card.suit]}
                isSelected={selectedHandCards.includes(card.id)}
                isClaimed={!!claimedCards[card.id]}
                isShuffling={isShuffling}
                index={idx}
                onHover={handleCardHover}
                onClick={() => handleOpenCardDetails(card)}
                onToggleSelect={(e) => handleToggleCardSelection(card.id, e)}
              />
            ))}
          </div>

        </div>

        {/* ========================================================
            COLUMN 4: COMPRAS & PEDIDOS (Gold / Amber Neon)
        ======================================================== */}
        <div className="flex flex-col space-y-3">
          
          {/* Column Arcade Header */}
          <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-gradient-to-r from-amber-950/70 to-slate-900 border border-amber-500/40 shadow-[0_0_15px_rgba(245,158,11,0.2)]">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-base font-black text-amber-400">♣</span>
              <div className="min-w-0">
                <h3 className="text-xs font-black uppercase text-amber-300 tracking-wider truncate font-mono">
                  Compras & Fornecedor
                </h3>
                <p className="text-[10px] text-amber-400/80 font-mono">Saving & Suprimentos</p>
              </div>
            </div>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 shrink-0">
              +R$ {calculatedMetrics.estimatedSavings.toLocaleString('pt-BR')}
            </span>
          </div>

          {/* Cards Stack */}
          <div className="flex flex-col space-y-3">
            {cardDecks.purchase.map((card, idx) => (
              <RenderGameCard
                key={card.id}
                card={card}
                theme={suitThemes[card.suit]}
                isSelected={selectedHandCards.includes(card.id)}
                isClaimed={!!claimedCards[card.id]}
                isShuffling={isShuffling}
                index={idx}
                onHover={handleCardHover}
                onClick={() => handleOpenCardDetails(card)}
                onToggleSelect={(e) => handleToggleCardSelection(card.id, e)}
              />
            ))}
          </div>

        </div>

      </div>

      {/* FOOTER QUICK LEGEND & SHORTCUTS */}
      <div className="relative z-10 mt-8 pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400 font-mono">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-pink-500 shadow-[0_0_6px_rgba(244,63,94,0.8)]" />
            <span>♠ Custos / CMV</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.8)]" />
            <span>♦ Giro / Acurácia</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-[0_0_6px_rgba(6,182,212,0.8)]" />
            <span>♥ Perdas / PVPS</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 shadow-[0_0_6px_rgba(245,158,11,0.8)]" />
            <span>♣ Compras / Saving</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-[11px] text-slate-500">
            Dica: Clique em qualquer carta para abrir o Dossiê Analítico Completo
          </span>
        </div>
      </div>

      {/* ========================================================
          CARD INSPECTION & DEEP ANALYTICAL REPORT MODAL
      ======================================================== */}
      {inspectedCard && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative w-full max-w-4xl bg-slate-950 border border-slate-700/80 rounded-3xl shadow-[0_0_50px_rgba(0,0,0,0.9)] overflow-hidden flex flex-col max-h-[92vh]">
            
            {/* Modal Header */}
            <div className={`px-6 py-4 bg-gradient-to-r ${suitThemes[inspectedCard.suit].headerColor} flex items-center justify-between text-white`}>
              <div className="flex items-center gap-3">
                <span className="text-2xl font-black">{inspectedCard.suitSymbol}</span>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-black tracking-wide font-mono uppercase">
                      {inspectedCard.title}
                    </h3>
                    <span className="px-2 py-0.5 text-[10px] font-black uppercase tracking-wider bg-black/30 rounded-full border border-white/20">
                      RANK {inspectedCard.rank} • {inspectedCard.rarity}
                    </span>
                  </div>
                  <p className="text-xs text-white/80 font-mono">{inspectedCard.subtitle}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setInspectedCard(null)}
                className="p-1.5 bg-black/30 hover:bg-black/50 text-white rounded-xl transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body: Left Giant Card + Right Deep Analytics */}
            <div className="p-6 overflow-y-auto flex-1 grid grid-cols-1 md:grid-cols-12 gap-6 font-mono text-slate-200">
              
              {/* Left Column: Holographic Giant Card Showcase (4 cols) */}
              <div className="md:col-span-5 flex flex-col items-center justify-start space-y-4">
                
                {/* Giant Playing Card with Foil Shimmer */}
                <div className={`relative w-full max-w-[280px] aspect-[5/7] rounded-3xl p-5 flex flex-col justify-between bg-gradient-to-b ${suitThemes[inspectedCard.suit].bgGradient} border-2 border-slate-700 shadow-[0_0_35px_rgba(0,0,0,0.8)] overflow-hidden group`}>
                  
                  {/* Holographic Shimmer Effect */}
                  <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent opacity-40 pointer-events-none group-hover:opacity-75 transition-opacity" />
                  
                  {/* Top-Left Card Rank & Suit */}
                  <div className="flex items-center justify-between">
                    <div className="flex flex-col items-center">
                      <span className="text-2xl font-black font-mono leading-none">{inspectedCard.rank}</span>
                      <span className="text-lg leading-none">{inspectedCard.suitSymbol}</span>
                    </div>
                    <span className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase border ${suitThemes[inspectedCard.suit].badgeBg} ${suitThemes[inspectedCard.suit].badgeText}`}>
                      {inspectedCard.statusBadge.text}
                    </span>
                  </div>

                  {/* Center Emblem & Metric Display */}
                  <div className="flex flex-col items-center justify-center my-auto text-center py-4">
                    <div className="w-16 h-16 rounded-2xl bg-slate-950/80 border border-slate-700/80 flex items-center justify-center mb-3 shadow-inner">
                      <span className="text-3xl">{inspectedCard.suitSymbol}</span>
                    </div>
                    <div className="text-2xl sm:text-3xl font-black text-white tracking-tight drop-shadow-md">
                      {inspectedCard.primaryValue}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-1 uppercase tracking-wider font-semibold">
                      {inspectedCard.primaryLabel}
                    </div>
                  </div>

                  {/* Bottom Card Footer */}
                  <div className="flex items-center justify-between pt-3 border-t border-slate-800/80 text-[10px]">
                    <span className="text-slate-400">PODER {inspectedCard.powerScore}</span>
                    <span className="text-amber-400 font-bold">+{inspectedCard.xpReward} XP</span>
                  </div>

                </div>

                {/* Claim XP Button */}
                <button
                  type="button"
                  onClick={() => handleClaimXp(inspectedCard)}
                  disabled={claimedCards[inspectedCard.id]}
                  className={`w-full max-w-[280px] py-2.5 px-4 rounded-xl text-xs font-bold font-mono flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    claimedCards[inspectedCard.id]
                      ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                      : 'bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 hover:brightness-110 shadow-[0_0_15px_rgba(245,158,11,0.4)] active:scale-95'
                  }`}
                >
                  <Trophy className="w-4 h-4" />
                  <span>
                    {claimedCards[inspectedCard.id] ? 'Recompensa Coletada (+XP)' : `Resgatar +${inspectedCard.xpReward} XP da Missão`}
                  </span>
                </button>

              </div>

              {/* Right Column: Deep Analytical Report & Action Recommendations (7 cols) */}
              <div className="md:col-span-7 flex flex-col space-y-4">
                
                {/* Lore / Executive Summary */}
                <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800">
                  <div className="text-xs font-bold text-amber-400 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Dossiê da Carta & Contexto Operacional</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed font-sans">
                    {inspectedCard.lore}
                  </p>
                </div>

                {/* Key Metric Target vs Real Scoreboard */}
                <div className="grid grid-cols-3 gap-2.5">
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                    <div className="text-[10px] text-slate-400 uppercase">Meta Esperada</div>
                    <div className="text-sm font-bold text-white mt-1">{inspectedCard.details.target}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                    <div className="text-[10px] text-slate-400 uppercase">Real Apurado</div>
                    <div className="text-sm font-bold text-emerald-400 mt-1">{inspectedCard.details.actual}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                    <div className="text-[10px] text-slate-400 uppercase">Eficiência</div>
                    <div className="text-sm font-bold text-cyan-400 mt-1">{inspectedCard.details.efficiency}</div>
                  </div>
                </div>

                {/* AI / Executive Recommendation */}
                <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-950/40 via-slate-900 to-slate-950 border border-emerald-500/30">
                  <div className="text-xs font-bold text-emerald-300 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Recomendação do Sistema de Inteligência</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed font-sans">
                    {inspectedCard.details.actionAdvice}
                  </p>
                </div>

                {/* Insumos Relacionados no Estoque Real */}
                {inspectedCard.relatedItems && inspectedCard.relatedItems.length > 0 && (
                  <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800">
                    <div className="text-xs font-bold text-slate-300 uppercase mb-2 flex items-center justify-between">
                      <span>Insumos Monitorados neste Dossiê</span>
                      <span className="text-[10px] text-slate-500">Base Ativa</span>
                    </div>
                    <div className="space-y-1.5">
                      {inspectedCard.relatedItems.map((item, i) => (
                        <div key={i} className="flex items-center justify-between text-xs py-1 px-2 rounded-lg bg-slate-950 border border-slate-800">
                          <span className="font-sans text-slate-200">{item.name}</span>
                          <div className="flex items-center gap-2">
                            <span className="text-emerald-400 font-mono font-bold">{item.metric}</span>
                            <span className="text-[9px] bg-slate-800 px-1.5 py-0.5 rounded text-slate-400">{item.status}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Action Buttons in Modal */}
                <div className="pt-2 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      soundManager.playPowerUp();
                      window.print();
                    }}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Imprimir Este Dossiê</span>
                  </button>

                  {onNavigate && (
                    <button
                      type="button"
                      onClick={() => {
                        setInspectedCard(null);
                        if (inspectedCard.suit === 'cost' || inspectedCard.suit === 'stock') {
                          onNavigate('inventory');
                        } else if (inspectedCard.suit === 'purchase') {
                          onNavigate('purchase-orders');
                        } else {
                          onNavigate('movements');
                        }
                      }}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 transition-colors cursor-pointer ml-auto"
                    >
                      <span>Ir Para a Operação</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
};

// ========================================================
// SUBCOMPONENT: RENDER INDIVIDUAL GAME PLAYING CARD
// ========================================================
interface RenderGameCardProps {
  card: GameReportCard;
  theme: {
    headerColor: string;
    borderGlow: string;
    bgGradient: string;
    accentText: string;
    badgeBg: string;
    badgeText: string;
  };
  isSelected: boolean;
  isClaimed: boolean;
  isShuffling: boolean;
  index: number;
  onHover: () => void;
  onClick: () => void;
  onToggleSelect: (e: React.MouseEvent) => void;
}

const RenderGameCard: React.FC<RenderGameCardProps> = ({
  card,
  theme,
  isSelected,
  isClaimed,
  isShuffling,
  index,
  onHover,
  onClick,
  onToggleSelect
}) => {
  return (
    <div
      onClick={onClick}
      onMouseEnter={onHover}
      style={{
        transitionDelay: isShuffling ? `${index * 60}ms` : '0ms'
      }}
      className={`group relative rounded-2xl p-3.5 border transition-all duration-300 cursor-pointer overflow-hidden ${
        isShuffling ? 'translate-y-4 scale-95 opacity-50' : 'translate-y-0 scale-100 opacity-100'
      } ${
        isSelected
          ? 'border-amber-400 bg-amber-950/40 shadow-[0_0_20px_rgba(245,158,11,0.5)] -translate-y-1'
          : `border-slate-800 bg-slate-950/80 hover:bg-slate-900 ${theme.borderGlow} hover:-translate-y-1.5`
      }`}
    >
      {/* Top Foil Shine on Hover */}
      <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

      {/* Card Header: Rank, Suit Symbol, Title & Selector */}
      <div className="flex items-start justify-between gap-2 mb-2 font-mono">
        <div className="flex items-center gap-1.5 min-w-0">
          <div className="flex items-center justify-center w-6 h-6 rounded-lg bg-slate-900 border border-slate-700 text-xs font-black text-white shrink-0">
            <span>{card.rank}</span>
          </div>
          <span className={`text-sm font-black ${theme.accentText}`}>{card.suitSymbol}</span>
          <div className="min-w-0">
            <h4 className="text-xs font-bold text-white group-hover:text-emerald-300 transition-colors truncate">
              {card.title}
            </h4>
          </div>
        </div>

        {/* Mini Select Checkbox for Hand Combos */}
        <button
          type="button"
          onClick={onToggleSelect}
          className={`w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-black border transition-all cursor-pointer ${
            isSelected
              ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.8)]'
              : 'bg-slate-900 border-slate-700 text-slate-500 hover:border-slate-500'
          }`}
          title="Selecionar carta para a mão de combos"
        >
          {isSelected ? '✓' : '+'}
        </button>
      </div>

      {/* Card Body: Metric & Sparkline */}
      <div className="my-2.5 flex items-baseline justify-between font-mono">
        <div>
          <div className="text-lg sm:text-xl font-black text-white tracking-tight">
            {card.primaryValue}
          </div>
          <div className="text-[10px] text-slate-400 font-medium truncate">
            {card.primaryLabel}
          </div>
        </div>

        {/* Trend Indicator */}
        <div className="text-right">
          <div className={`text-xs font-bold flex items-center justify-end gap-0.5 ${
            card.trend.isPositive ? 'text-emerald-400' : 'text-amber-400'
          }`}>
            {card.trend.isPositive ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
            <span>{card.trend.value}</span>
          </div>
          <div className="text-[9px] text-slate-500 truncate max-w-[110px]">
            {card.trend.label}
          </div>
        </div>
      </div>

      {/* Card Footer: Rarity Badge & XP Score */}
      <div className="pt-2 border-t border-slate-900 flex items-center justify-between text-[10px] font-mono">
        <span className={`px-1.5 py-0.2 rounded border font-semibold uppercase tracking-wider ${theme.badgeBg} ${theme.badgeText}`}>
          {card.statusBadge.text}
        </span>
        <div className="flex items-center gap-1.5">
          {isClaimed && (
            <span className="text-emerald-400 font-bold text-[9px]">EXP COLETADO</span>
          )}
          <span className="text-amber-400 font-bold">+{card.xpReward} XP</span>
        </div>
      </div>

    </div>
  );
};
