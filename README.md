# NortFinanceiro (EstoquePro / RestôStock Flow)

Sistema multiempresa de gestão de estoque e compras para redes gastronômicas:
lojas, marcas, divisões, grupos de rede, insumos com código de barras,
movimentações, auditoria em lote, fichas técnicas, cotações, pedidos de compra,
fornecedores, usuários e relatórios.

Stack: React 19 + TypeScript + Vite + Tailwind CSS 4.

## Rodando localmente

```bash
bun install        # ou: npm install
bun run dev        # http://localhost:3000
```

Outros comandos: `build`, `preview`, `lint` (checagem de tipos com `tsc`).

## Estrutura

```
src/
  App.tsx              composição das telas e modais
  hooks/               estado compartilhado (toast, confirmação, leitor USB)
  components/          modais e componentes de interface
  components/views/    telas do menu lateral
  services/            persistência (hoje: localStorage)
  types/               tipos de domínio
  utils/               utilitários (som, coleções)
```

## Observações

- Os dados são salvos apenas no `localStorage` do navegador (sem backend).
- Projeto originado no Google AI Studio.
