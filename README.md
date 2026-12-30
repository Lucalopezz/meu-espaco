<div align="center">

# Meu Espaço

**Hub pessoal self-hosted para home lab que integra Calendário & Rotinas, Treinos com Volume Inteligente, Dieta (Tabela TACO & TBCA), Monitoramento de Peso e API para IA — tudo em um único aplicativo web responsivo e 100% offline-first.**

![Node.js 24](https://img.shields.io/badge/Node.js-24%2B-339933?logo=node.js&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white)
![SQLite FTS5](https://img.shields.io/badge/SQLite-node%3Asqlite%20%2B%20FTS5-003B57?logo=sqlite&logoColor=white)
![Docker Compose](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)
![Licença MIT](https://img.shields.io/badge/Licen%C3%A7a-MIT-10b981)

<br />

<img src="docs/screenshots/showcase/01-calendario-semana.png" alt="Meu Espaço — Calendário semanal integrado com treino e dieta" width="100%" />

</div>

---

## Por que usar o Meu Espaço?

- **100% self-hosted e privado:** seus dados ficam em um único arquivo SQLite (`data/meu-espaco.db`) no seu servidor ou home lab — sem assinaturas, sem telemetria e sem dependência de nuvem.
- **Tudo conectado de verdade:** altere seu peso no monitoramento diário e o cálculo de gasto energético (Mifflin-St Jeor) e as metas `g/kg` da dieta se atualizam automaticamente; ative um plano de treino ou dieta e a semana do calendário reflete tudo na hora.
- **Offline-first & tempo real:** Tabela TACO completa (597 alimentos) com busca instantânea FTS5, catálogo offline de exercícios e sincronização entre abas/dispositivos via **SSE (`/api/events`)**.
- **Desktop produtivo + Mobile-first:** navegação inferior dedicada no celular, sub-barras recolhíveis, foco de dia único e modais em bottom sheet, com temas **Claro** e **Escuro**.
- **Pronto para IA e Backup:** endpoints enxutos em JSON e Markdown (`/api/ai/*`) para consultar seu contexto no Gemini/ChatGPT e container sidecar com backup diário automático no Google Drive.

---

## Tour pela Interface & Módulos

### 1. Calendário & Rotinas
Organize sua semana com templates reutilizáveis (*Dia de Treino*, *Dia de Cardio*, *Dia de Estudo*, *Dia de Descanso*, *Fim de Semana*) e visualize horários, treino e dieta em um só lugar:

- **Semana (Seg–Dom):** arraste templates diretamente sobre qualquer dia (ou aplique em **Hoje** com um clique), com badges automáticos da sessão de treino e da dieta vinculadas.
- **Comparar lado a lado:** compare múltiplos templates no mesmo eixo de horário com barra proporcional por categoria e cálculo de horas ocupadas vs. tempo livre.
- **Edição direta fluida:** drag & drop de blocos (vertical e entre colunas), `Alt` + arrastar para duplicar, redimensionamento pelas bordas, **Banco de Tarefas** arrastável, blocos opcionais tracejados, `Ctrl+Z`, **Resumo & Matriz** em Markdown e **PDF / Imprimir** em A4 paisagem.
- **Visão Unificada do Dia:** painel integrado de qualquer dia combinando grade horária, sessão de treino e refeições/macros (com overrides rápidos por dia).

---

### 2. Treinos (Pastas, Camadas de Volume e Técnicas de Série)

<img src="docs/screenshots/showcase/02-treinos-planos-volume.png" alt="Módulo de Treinos com pastas, camadas de volume, técnicas de série e painel de volume semanal" width="100%" />

- **Pastas em árvore (1 nível) & ativação explícita:** organize suas divisões em pastas (*Hipertrofia*, *Manutenção & Deload*, etc.) com arrastar e soltar. Navegue e pré-visualize outros planos ou camadas livremente sem alterar o treino vigente — só muda quando você clicar no botão verde **Marcar como ativo**.
- **Tipos de série & equivalência de volume:** suporte nativo a **9 técnicas** — `Work-set` (`1.0×`), `Top Set` (`1.0×`), `Back-off Set` (`1.0×`), `Deadstop` (`1.0×`), `Drop-Set` (`1.5×`), `Muscle Round` (`2.0×`), `Cluster-Set` (`2.0×`), `Rest-Pause` (`2.0×`) e `Myo-Reps` (`2.0×`) — com múltiplos blocos no mesmo exercício (ex.: `1× Top Set 5-7 + 2× Back-off 8-10`) e fator de equivalência editável.
- **Camadas de escalabilidade de volume:** evolua seu mesociclo adicionando séries (`+N`), removendo séries (`-N`), trocando a técnica de um exercício ou inserindo novos exercícios em camadas (`Camada 1 — Base`, `Camada 2`, ...) dentro do mesmo plano, com prévia instantânea de deltas por músculo.
- **Volume semanal inteligente em 16 grupamentos:** alternância imediata entre **Total Fracionado (`1.0×` primário + `0.5×` secundário)** e **Só Direto (`1.0×`)**, com faixas-alvo editáveis, comparador seletivo de divisões e catálogo offline de **138 exercícios** sem imagens externas.

---

### 3. Dieta & Nutrição (Tabela TACO + TBCA + Equivalentes + Timeline)

<img src="docs/screenshots/showcase/03-dieta-refeicoes-equivalentes.png" alt="Módulo de Dieta com pastas, etapas de progressão, resumo de macros e refeições equivalentes" width="100%" />

- **Tabela TACO (4ª Ed. — UNICAMP) 100% offline:** **597 alimentos oficiais** indexados no SQLite com busca instantânea **FTS5 sem acento** (ex.: `feijao carioca` encontra *Feijão, carioca, cozido*), além de alimentos complementares com fonte citada (TBCA USP / rótulo oficial) e **Receitas / Marmitas compostas**.
- **Pastas, pré-visualização e ativação explícita:** organize templates (*Cutting*, *Manutenção*, *Bulking*) em pastas e inspecione qualquer etapa da **Timeline de progressões** em modo leitura seguro antes de ativar ou restaurar.
- **Refeições equivalentes / substitutivas:** cadastre múltiplas opções na mesma refeição (ex.: *Pão e ovos* ⇄ *Mingau de aveia com whey*) e simule trocas em tempo real sem duplicar os totais diários.
- **Conversão automática de alimentos & comparador:** aba dedicada para calcular substituições equivalentes de carboidratos, proteínas, frutas, laticínios e gorduras, além de comparação lado a lado entre dietas.

---

### 4. Monitoramento de Peso & Perfil Corporal (Mifflin-St Jeor)

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/showcase/04-peso-evolucao.png" alt="Monitoramento diário de peso com gráfico de evolução e média móvel de 7 dias" width="100%" />
      <br />
      <sub><b>Monitoramento de peso</b> — tendência por média móvel de 7 dias, anotações diárias e importação em lote</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/showcase/05-perfil-mifflin-st-jeor.png" alt="Perfil corporal com cálculo Mifflin-St Jeor e seletor guiado de atividade" width="100%" />
      <br />
      <sub><b>Perfil energético</b> — TMB, GET/TDEE (Mifflin-St Jeor) e sugestões automáticas de metas</sub>
    </td>
  </tr>
</table>

- **Menu de Perfil no cabeçalho:** separa o uso diário (**Monitoramento de peso**) da configuração periódica (**Gasto energético e metas**).
- **Mifflin-St Jeor como fonte única da verdade:** calcula TMB e GET/TDEE, auxilia na escolha do fator de atividade com base em treinos/sem, cardios/sem e passos/dia, e sincroniza peso e metas calóricas com toda a aplicação.
- **Gráfico de evolução de peso:** registro diário com flag *Em jejum*, observações, dias sem pesagem, importação em lote (`DD/MM - peso - observação`), média móvel de 7 dias e gráfico interativo (**Área + Tendência 7d + Pontos diários**).

---

### 5. Experiência Mobile-first + Consulta para IA

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/showcase/06-mobile-treinos.png" alt="Interface mobile do módulo de Treinos" width="280" />
      <br />
      <sub><b>Treinos no celular</b> — gaveta de pastas, camadas de volume e barra inferior dedicada</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/showcase/07-mobile-dieta.png" alt="Interface mobile do módulo de Dieta" width="280" />
      <br />
      <sub><b>Dieta no celular</b> — sub-barra recolhível, etapas de progressão e metas sempre visíveis</sub>
    </td>
  </tr>
</table>

- **Confortável no celular:** sem rolagem horizontal involuntária, alvos de toque confortáveis, sub-barras recolhíveis, gavetas deslizantes para pastas e modais em formato bottom sheet.
- **Consulta somente-leitura para IA (`/api/ai/*`):** endpoints otimizados em **JSON** e **Markdown** (`.md` / `?format=markdown`) com `?activeOnly=true` para enviar apenas o treino e a dieta vigentes, mais botão **IA** no cabeçalho com cópia segura inclusive em HTTP na rede local/Tailscale.

---

## Como rodar no Home Lab (Docker Compose)

Suba a aplicação inteira (servidor + frontend + agendador de backup) em menos de 1 minuto:

```bash
git clone https://github.com/Lucalopezz/meu-espaco.git
cd meu-espaco
cp .env.example .env
docker compose up -d --build
```

Acesse `http://localhost:8095` (ou o IP / Tailscale do seu servidor).

- **Persistência:** os dados ficam em `./data/meu-espaco.db` (com snapshots locais automáticos em `./data/backups/`).
- **Seed inicial limpo:** na primeira execução com banco vazio, o app carrega automaticamente a Tabela TACO (597 alimentos), o catálogo de 138 exercícios e modelos genéricos de exemplo (que podem ser editados ou removidos livremente).
- **Migração legada:** se existir `./data/routines.json` na primeira execução, ele é importado automaticamente para o SQLite.
- **Proteção opcional da API de IA:** ao expor via HTTPS público (Cloudflare Tunnel / Tailscale Funnel), defina `AI_READ_TOKEN` no `.env` para exigir `Authorization: Bearer <token>` ou `?token=<token>` nas rotas `/api/ai/*`.

---

## Backup Automático no Google Drive (Docker)

O [docker-compose.yml](docker-compose.yml) inclui o container sidecar **`meu-espaco-backup`** ([Dockerfile.backup](Dockerfile.backup)), desacoplado do `systemd` do host. Ele gera snapshots consistentes com `VACUUM INTO` + `PRAGMA integrity_check`, compacta em `.db.gz` e envia automaticamente para o Google Drive (padrão às **22:00**, configurável via `BACKUP_CRON`), mantendo **30 dias** de backups diários + **1 cópia fixa por mês**.

```bash
# Ver status dos containers (app + agendador de backup)
docker compose ps

# Acompanhar os logs do agendador e dos backups executados
docker compose logs -f meu-espaco-backup

# Disparar um backup manual imediato para o Google Drive
docker compose exec meu-espaco-backup /app/scripts/backup-gdrive.sh

# Listar arquivos de backup já salvos no Google Drive
docker compose exec meu-espaco-backup rclone lsl gdrive:Backups/meu-espaco
```

Para configuração inicial do `rclone` (incluindo via túnel SSH) e restauração completa em outro servidor, consulte [docs/BACKUP_GDRIVE.md](docs/BACKUP_GDRIVE.md).

---

## Arquitetura & Stack

Monorepo organizado com **pnpm workspaces** e separação estrita de responsabilidades:

- **`packages/shared`** — contratos TypeScript e schemas **Zod** compartilhados entre backend e frontend, modularizados por domínio (`calendar.ts`, `workouts/` com `setTypes`, `exercises`, `plans`, `layers` e `inputs`, `diet/` com `foods`, `goals`, `meals` e `templates`, `profile.ts`, `integration.ts`, `ai.ts`).
- **`apps/server`** — **Node.js 24 + TypeScript** (HTTP nativo sem framework pesado) + **SQLite** via `node:sqlite` (`WAL` + `FTS5`) + **SSE** (`/api/events`), em camadas estritas:
  - `routes/` → `controllers/` → `services/` → `repositories/` (decompostos por agregado em `calendar/`, `workouts/` e `diet/`) + `utils/` (funções puras).
- **`apps/web`** — **React 19 + TypeScript + Vite + Tailwind CSS v4** + Radix Dialog, servida em produção pelo próprio servidor Node:
  - `hooks/` (estado, sincronização e handlers), `lib/` (cliente HTTP e cálculos puros) e `components/<modulo>/` (**um componente por arquivo**).

---

## Desenvolvimento local (Node 24+ e `pnpm`)

```bash
pnpm install
pnpm typecheck
pnpm build
pnpm test
pnpm start
```

Para desenvolvimento com hot-reload do frontend:

```bash
pnpm dev:server   # terminal 1 (porta 8095)
pnpm dev:web      # terminal 2 (porta 5173 com proxy para /api)
```

---

## API REST (Resumo)

Todos os endpoints de escrita disparam eventos em tempo real via `GET /api/events` (SSE).

| Módulo | Endpoints Principais |
|---|---|
| **Sistema** | `GET /api/health` · `GET /api/events` (SSE) |
| **Calendário** | `GET/PUT /api/state` · `GET /api/export/summary` · `GET/POST/PATCH/DELETE /api/routines` · `POST /api/routines/:id/duplicate` · `POST/PATCH/DELETE /api/routines/:id/blocks` · `GET/POST/DELETE /api/tasks` · `PUT /api/week` · `PUT /api/settings` |
| **Treinos** | `GET /api/workouts/muscles` · `PUT /api/workouts/muscles/targets` · `GET/POST/PATCH/DELETE /api/workouts/exercises` · `GET/POST/PATCH/DELETE /api/workouts/folders` · `GET/POST/PATCH/DELETE /api/workouts/plans` · `GET /api/workouts/plans/:id/volume` · `POST /api/workouts/plans/:id/duplicate` · `POST/PATCH/DELETE /api/workouts/plans/:planId/layers` · `PATCH/DELETE /api/workouts/layers/:layerId` · `POST/PATCH/DELETE /api/workouts/plans/:planId/sessions` · `PATCH/DELETE /api/workouts/sessions/:sessionId` |
| **Dieta** | `GET/POST/PATCH/DELETE /api/diet/foods` (FTS5 `?q=...`) · `GET /api/diet/foods/categories` · `GET/POST/PATCH/DELETE /api/diet/recipes` · `GET/PUT /api/diet/goals` · `GET/POST/PATCH/DELETE /api/diet/folders` · `GET/POST/PATCH/DELETE /api/diet/templates` · `POST /api/diet/templates/:id/duplicate` · `POST /api/diet/templates/:id/progressions` · `POST /api/diet/templates/:id/revisions/:revisionId/restore` · `DELETE /api/diet/templates/:id/revisions/:revisionId` |
| **Perfil & Peso** | `GET/PUT /api/profile` · `GET/POST /api/profile/weights` · `POST /api/profile/weights/import` · `PATCH/DELETE /api/profile/weights/:id` |
| **Integração** | `GET /api/integration/week` · `GET/PATCH /api/integration/day/:dayKey` · `POST /api/integration/week/sync-workout-plan` |
| **Consulta IA (somente leitura)** | `GET /api/ai` · `GET /api/ai/context(.md)` · `GET /api/ai/workouts(.md)` · `GET /api/ai/diet(.md)` · `GET /api/ai/calendar(.md)` (`?format=markdown`, `?activeOnly=true`, `?includeCatalog=true`, `AI_READ_TOKEN` opcional) |

---

## Documentação Adicional

- [AGENTS.md](AGENTS.md) — Convenções de arquitetura, tipagem, docblocks, privacidade e fluxo de entregas.
- [docs/BACKUP_GDRIVE.md](docs/BACKUP_GDRIVE.md) — Configuração e restauração do backup automático via Docker + Google Drive.
- [docs/ROADMAP.md](docs/ROADMAP.md) — Visão, decisões arquiteturais e histórico de entregas.
- [docs/REVIEW_GUIDE.md](docs/REVIEW_GUIDE.md) — Guia passo a passo para revisão de código.
- [docs/versionamento.md](docs/versionamento.md) — Política de versionamento semântico e releases automáticas na `main`.

## Licença

MIT
