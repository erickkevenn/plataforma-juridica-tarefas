## Coord Tarefas Jurídicas — Projeto e Frontend

Plataforma para centralizar tarefas jurídicas (prazos, peças, audiências e avisos), automatizar o máximo possível e registrar quem fez o quê e quando. Permite ajustar regras de prazo (MVP com feriados) e foi arquitetada para integrar com outros sistemas no futuro.

Este repositório contém o frontend em `frontend/` (Vite + React + TypeScript) e um mock de API/eventos local para desenvolvimento.

---

## Como rodar (WSL/bash)

1) Instale dependências
```bash
cd frontend
npm install # ou yarn / pnpm
```

2) Inicie o dev server
```bash
npm run dev
```

Abra `http://localhost:5173`.

Credenciais demo:
- Email: `demo@demo.com`
- Senha: `demo123`

Observação: mensagens de erro do provedor de IA (ERROR_OPENAI/ConnectError) são transitórias e não impactam a execução local.

---

## Stack principal
- React 18 + Vite + TypeScript
- React Router 6 (rotas e proteção)
- Zustand (estado de autenticação e notificações)
- TanStack React Query (cache, revalidação, estados de loading/erro)
- Tailwind CSS (estilos utilitários)
- dnd-kit (drag & drop no Kanban)
- date-fns (datas/SLA)

---

## Rotas e funcionalidades implementadas

- `/login` (A11y, foco, labels, mensagens):
  - Campos: e-mail, senha, lembrar-me; estados: carregando, erro de credencial, bloqueio após N tentativas.
  - Pós-condição: ao logar, redireciona para `/dashboard`.

- `/dashboard`:
  - KPIs: abertas, vencendo hoje, vencidas, peças pendentes.
  - Lista "Minhas Tarefas" (até 10) com título, prazo, SLA (badge).
  - Tempo real: reage a `task.created` e `task.updated` via event bus mock e invalida caches do React Query.
  - Estados: loading, empty, error com "tentar novamente".

- `/kanban`:
  - Colunas: ABERTA | ANDAMENTO | REVISAO | CONCLUIDA.
  - Card: título, prazo legível, SLA (verde/âmbar/vermelho), tags (quando houver).
  - Drag & Drop com dnd-kit, Optimistic UI e rollback visual em falhas (via estado otimista + invalidação).
  - Filtros básicos podem ser estendidos (MVP demonstra base de dados/estado).

- `/tarefas` (lista/tabela):
  - Colunas: título, processo, responsável, status, prazo, SLA, tags.
  - Busca, ordenação por prazo, paginação.

- `/tarefas/nova` (criação):
  - Campos: título*, descrição(opcional), processo, responsável, prazo* (data futura), prioridade, tags.
  - Validações: obrigatórios; prazo futuro.
  - UX: confirmação ao sair (quando houver edição), toast simples (alert) e redirect para detalhe.

- `/tarefas/:id` (detalhe):
  - Resumo editável inline: título, status, prioridade, prazo, SLA (badge).
  - Checklist com progresso; atividade/auditoria (MVP mostrado); pronto para anexos/comentários em iterações.
  - Concorrência básica: edição local e revalidação; facilmente extensível para versionamento/etag.

- `/calendario`:
  - Visão semanal (MVP): eventos coloridos por SLA; fácil extensão para mês/dia.

- `/notificacoes`:
  - Lista lidas/não lidas; abrir origem. Badge global na topbar.

- `/admin` (MVP mínimo):
  - Placeholders de usuários/perfis.
  - Configuração de SLA: tabela de feriados (UI simples, sem engine de prazo ainda).

---

## API e eventos (mock)
- `src/lib/api.ts`: banco em memória com operações de listar/criar/atualizar tarefas, cálculo de SLA (verde/âmbar/vermelho) por proximidade do prazo e geração de KPIs.
- `src/lib/events.ts`: event bus simples; emite `task.created` e `task.updated` para atualizar KPIs/listas em tempo real.

Fácil de substituir por backend real: mantenha a forma das funções, trocando por fetch/axios e websockets/SSE/GRPC.

---

## Armazenamento de estado
- `src/stores/authStore.ts`: autenticação (Zustand) com controle de tentativas e bloqueio temporário.
- `src/stores/notificationsStore.ts`: notificações com contagem de não lidas e marcação em lote.

---

## Acessibilidade (A11y)
- Labels claros, `autoFocus` no primeiro campo, `aria-invalid` em erros, navegação por teclado.
- Estados visuais de loading/erro e mensagens descritivas nos formulários.

---

## Estrutura do projeto (frontend)
```
src/
  lib/        # api.ts (mock), events.ts (bus)
  stores/     # authStore, notificationsStore
  ui/         # AppLayout (sidebar/topbar)
  views/      # páginas (Login, Dashboard, Kanban, Tarefas, etc.)
  router.tsx  # definição de rotas + proteção
  main.tsx    # bootstrap com React Query + Router
  index.css   # Tailwind
```

---

## Scripts úteis
- `npm run dev`: inicia em desenvolvimento (porta 5173)
- `npm run build`: build de produção
- `npm run preview`: pré-visualiza o build

Para alterar a porta: `npm run dev -- --port 5174`.

---

## Próximos passos sugeridos
- Substituir mock por backend real (REST/SSE ou gRPC + gateway), autenticação JWT e refresh tokens.
- Engine de prazo com regras configuráveis + feriados nacionais/locais.
- Upload de peças/documentos e comentários com @menções (autocomplete).
- Conflitos de edição com versão/ETag, modais de mesclagem.
- Testes (unit/e2e) e CI/CD.

3) Credenciais demo
- Email: `demo@demo.com`
- Senha: `demo123`

Rotas principais: `/login`, `/dashboard`, `/kanban`, `/tarefas`, `/tarefas/nova`, `/tarefas/:id`, `/calendario`, `/notificacoes`, `/admin`.