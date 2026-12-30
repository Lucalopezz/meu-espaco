# Roadmap & Arquitetura — Meu Espaço

Este documento registra a arquitetura definitiva e o histórico de entregas do **Meu Espaço** (evolução do antigo `MyCalendar`) — um **hub pessoal self-hosted** para home lab conectando **Calendário & Rotinas + Treinos + Dieta + Perfil & Peso + Consulta para IA + Backup automático no Google Drive** em uma única aplicação leve, offline-first e sincronizada em tempo real via API REST + SSE.

---

## Decisões Arquiteturais Fechadas

| Dimensão | Decisão |
|---|---|
| **Identidade** | **Meu Espaço** (`meu-espaco`) — single-user sem login (rede local / Tailscale), com token opcional `AI_READ_TOKEN` para `/api/ai/*` |
| **Repositório** | Monorepo leve com **pnpm workspaces** (`packages/shared`, `apps/server`, `apps/web`) |
| **Backend** | **Node.js 24 + TypeScript** (HTTP nativo sem framework pesado) + **Zod** + SSE (`/api/events`) + repositórios SOLID por agregado |
| **Banco de Dados** | **SQLite** via `node:sqlite` nativo (zero dependências compiladas, `WAL` + `FTS5` nativo) em `data/meu-espaco.db` |
| **Migração & Backup** | Importação automática única de `data/routines.json` no 1º boot + snapshots locais (`VACUUM INTO`) em `data/backups/` + sidecar Docker `meu-espaco-backup` para Google Drive |
| **Frontend** | **React 19 + TypeScript + Vite + Tailwind CSS v4** + Radix Dialog — build estático servido pelo próprio backend, desktop + mobile-first |
| **Deploy (Home Lab)** | **Docker Compose** (Node 24 Alpine + `pnpm`), porta `8095` (configurável via `.env`), volume persistente em `./data` |

---

## Etapas Entregues

### Etapa 1 — Base Modular & Calendário (Concluída)
- Monorepo `pnpm` (`packages/shared`, `apps/server`, `apps/web`).
- Backend modular em `routes/`, `controllers/`, `services/`, `repositories/`, `utils/` e `db/` (migrations SQL versionadas).
- 100% de paridade funcional com o `MyCalendar`:
  - **Comparar** (templates lado a lado, barras por categoria, tempo ocupado/livre, duplicação rápida).
  - **Semana** (Seg–Dom com indicador *HOJE*, barra de templates arrastáveis e clique para aplicar em Hoje).
  - **Resumo** (cards, matriz comparativa e cópia em Markdown).
  - Drag & drop de blocos (mover, `Alt` para duplicar, resize top/bottom, encaixe 5/10/15/30 min, zoom, blocos opcionais tracejados, Banco de Tarefas, `Ctrl+Z`, tema Claro/Escuro, impressão/PDF A4 paisagem).
- Shell de navegação principal por abas: **Calendário**, **Treinos**, **Dieta** (e navegação inferior dedicada no celular).

### Etapa 2 — Módulo de Treinos (Concluída)
- **Foco:** planejamento e análise estrutural de volume semanal (complementar a apps de registro ao vivo de séries/cargas).
- **16 grupamentos musculares granulares:** Peito, Dorsais, Upper Back / Trapézio, Deltóide Anterior, Deltóide Lateral, Deltóide Posterior, Bíceps, Tríceps, Antebraço, Quadríceps, Posterior de Coxa, Glúteos, Adutores, Panturrilha, Abdômen e Lombar — todos com **faixas-alvo semanais editáveis**.
- **Catálogo offline de exercícios (138 itens):** sem dependência de imagens externas, com músculo primário (`1.0×`), músculos secundários (`0.5×` padrão, editável por exercício), equipamento e notas.
- **Planos, Sessões & Comparador Seletivo:** criar, duplicar e comparar divisões (*Upper / Lower*, *PPL + Upper*, *Full Body*, *ABC*) alocadas na semana.
- **Análise de Volume:** cálculo automático por sessão e total semanal por músculo, com alternância instantânea entre **"Total Fracionado (1.0 + 0.5)"** e **"Só Direto (1.0)"**.

### Etapa 3 — Módulo de Dieta (Concluída)
- **Tabela TACO (4ª edição — UNICAMP, 597 alimentos):** embarcada e indexada com SQLite `FTS5` sem acento para busca instantânea 100% offline.
- **Alimentos complementares & Receitas/Marmitas compostas:** suporte a alimentos com fonte oficial citada (TBCA USP / rótulo do fabricante) e receitas que somam automaticamente macros/kcal dos ingredientes.
- **Múltiplos templates, equivalentes & conversões:** templates de *Cutting*, *Reverse Diet*, *Manutenção* e *Bulking*, opções equivalentes/substitutivas por refeição (sem duplicar totais diários), **Timeline de progressões** com restauração e tabela automática de conversão de alimentos.

### Etapa 4 — Integração Calendário ↔ Treino ↔ Dieta (Concluída)
- Cada **Template de Dia** (Calendário) pode definir `dayType` (*Treino*, *Cardio*, *Descanso*, *Personalizado*) e uma **dieta padrão**.
- Na aba **Semana**, cada dia (Seg–Dom) vincula a **sessão de treino específica** e pode sobrescrever a dieta do dia, com sincronização direta a partir do plano de treino vigente.
- **Visão Unificada do Dia:** combina grade de horários, treino do dia e refeições organizadas por horário sugerido.

### Etapa 5 — Evolução Contínua, IA, Backup & Arquitetura (Concluída)
- **Perfil Corporal & Monitoramento de Peso:** fórmula de **Mifflin-St Jeor** como fonte única da verdade (TMB, GET/TDEE, seletor guiado de fator de atividade) + registro diário de peso (jejum, observações, importação em lote `DD/MM - peso - observação`) + gráfico interativo de evolução com média móvel de 7 dias.
- **Pastas em árvore (1 nível) & ativação explícita:** organização de planos de treino e templates de dieta em pastas com arrastar e soltar, separando completamente **visualizar/simular** de **Marcar como ativo**.
- **Tipos de série avançados & equivalência de volume:** 9 técnicas (`Work-set`, `Top Set`, `Back-off Set`, `Deadstop`, `Drop-Set`, `Muscle Round`, `Cluster-Set`, `Rest-Pause`, `Myo-Reps`), múltiplos blocos por exercício e ponderação ajustável (`1.0×`, `1.5×`, `2.0×`).
- **Camadas de volume evolutivas:** escalabilidade com adição/remoção de séries (`±N`), troca de técnicas de série por camada, identificação real de exercícios e re-vínculo/remoção de itens órfãos.
- **Consulta somente-leitura para IA (`/api/ai/*`):** exportação estruturada em JSON e Markdown (`.md`) com `?activeOnly=true` e modal **IA** com cópia segura via HTTP local/Tailscale.
- **Backup off-site automático:** container sidecar `meu-espaco-backup` (`VACUUM INTO` + `PRAGMA integrity_check` + `gzip` + `rclone` para Google Drive com retenção de 30 dias diários + 1 mensal).
- **Qualidade & Engenharia:** seeds iniciais 100% genéricos para novos clones, suíte automatizada (`shared` + `server` unit/integration/E2E + `web` Vitest), modularização de `packages/shared/src/{workouts,diet}/` e decomposição SOLID dos repositórios do backend (`calendar/`, `workouts/`, `diet/`).
