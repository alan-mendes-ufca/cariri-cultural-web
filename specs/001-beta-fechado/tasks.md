---
description: "Tarefas de implementação do beta fechado"
---

# Tasks: Beta fechado

**Input**: Design documents from `/specs/001-beta-fechado/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: obrigatórios (constituição, princípio IV). Escreva o teste antes e veja-o falhar.

**Organization**: uma fase por história, para entregar e validar cada uma sozinha.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: pode ser feita em paralelo (arquivos diferentes, sem dependência pendente)
- **[Story]**: história a que pertence (US1 a US5)
- "Referência" é o [clone-tabnews](https://github.com/filipedeschamps/clone-tabnews)

## Phase 1: Setup

**Purpose**: projeto rodando, com lint, testes e CI

- [X] T001 Copiar da referência `.editorconfig`, `.gitignore`, `.nvmrc`, `.prettierignore`, `.husky/`, `commitlint.config.js`, `eslint.config.mjs`, `jest.config.js` e `jsconfig.json` para a raiz
- [X] T002 Criar `package.json` a partir do da referência: trocar nome e descrição, remover `nodemailer`, acrescentar `joi` 18 e os scripts `invitation:create`, `curator:add`, `seed:dev` e `places:import` (`node --env-file=.env.development infra/scripts/<arquivo>.js`)
- [X] T003 [P] Criar `infra/compose.yaml` só com o Postgres 16 e `.env.development` sem as variáveis de e-mail
- [X] T004 [P] Criar `THIRD_PARTY_LICENSES.md` com o aviso MIT do clone-tabnews
- [X] T005 [P] Copiar `.github/workflows/linting.yaml` e `.github/workflows/tests.yaml`; se o repositório ficar no GitLab, escrever o equivalente em `.gitlab-ci.yml`

---

## Phase 2: Foundational

**Purpose**: o que todas as histórias usam

**⚠️ CRITICAL**: nenhuma história começa antes desta fase

### Servidor

- [X] T006 Copiar da referência `infra/controller.js`, `infra/database.js`, `infra/errors.js`, `infra/webserver.js` e `infra/scripts/wait-for-postgres.js`, trocando o endereço de produção em `infra/webserver.js`
- [X] T007 Copiar `models/migrator.js`, `pages/api/v1/status/index.js`, `pages/api/v1/migrations/index.js` e os testes dessas rotas em `tests/integration/api/v1/`
- [X] T008 Copiar `tests/orchestrator.js` sem as funções de e-mail e de ativação
- [X] T009 Criar as migrations de `users` e `sessions` em `infra/migrations/`, com as restrições de `data-model.md` para `users.username`, `users.email`, `users.password`, `users.features`, `sessions.token` e `sessions.user_id`, incluindo índice único em `lower(username)` e `lower(email)`
- [X] T010 [P] Criar `models/features.js` só com as três listas de permissões de `contracts/api.md`, sem nenhum `import`, para que os scripts também possam usá-lo
- [X] T011 [P] Copiar `models/password.js`, `models/session.js`, `models/authentication.js` e `models/user.js`
- [X] T012 Adaptar `models/authorization.js` com as features do projeto e `filterOutput` para `read:user`, `read:user:self` e `read:session`, sem expor `email` a outras pessoas; testar em `tests/unit/models/authorization.test.js`
- [X] T013 Criar `models/validateRequest.js` com Joi, com as regras de `data-model.md` para `users.username`, `users.email` e senha (8 a 72 caracteres)
- [X] T014 Copiar `pages/api/v1/sessions/index.js` e `pages/api/v1/user/index.js` com os testes em `tests/integration/api/v1/sessions/` e `tests/integration/api/v1/user/`

### Interface

- [X] T015 Criar `styles/global.css` com as cores e medidas de `contracts/ui.md`, nos temas claro e escuro, e `pages/_app.js` e `pages/_document.js` com a fonte Inter e `lang="pt-BR"`
- [X] T016 [P] Criar `components/ui/Button.js`, `TextLink.js`, `TextField.js`, `TextArea.js`, `Select.js` e `FilterToggle.js`, sem aceitar `className` nem `style`
- [X] T017 [P] Criar `components/ui/Notice.js`, `EmptyState.js`, `Skeleton.js` e `Dialog.js`, este sobre o elemento `<dialog>`
- [X] T018 Criar `components/useApi.js`, que busca com `swr` e distingue carregando, vazio, erro e sessão vencida, e `components/PageLayout.js`, com a navegação com texto e o desvio para `/entrar?next=`

### Publicação

- [X] T019 [P] Criar `public/robots.txt` bloqueando todos os buscadores
- [X] T020 Criar o projeto na Vercel e o banco no Neon, aplicar as migrations de produção pela linha de comando e registrar o passo a passo em `README.md`

**Checkpoint**: `GET /api/v1/status` responde 200 em produção e o CI passa em um pull request.

---

## Phase 3: User Story 1 - Entrar com um convite (Priority: P1) 🎯 MVP

**Goal**: a pessoa abre o link, cria a conta e entra.

**Independent Test**: roteiro US1 de `quickstart.md`.

### Tests for User Story 1 ⚠️

- [X] T021 [P] [US1] Testar criar, listar e consultar convites em `tests/integration/api/v1/invitations/`: testador recebe 403; usado, vencido e inexistente recebem o mesmo 404
- [X] T022 [P] [US1] Testar o cadastro em `tests/integration/api/v1/users/post.test.js`: convite válido, convite usado, e-mail repetido sem gastar o convite e dois pedidos simultâneos com o mesmo convite
- [X] T023 [P] [US1] Testar `tests/integration/api/v1/users/[username]/`: 403 para anônimo e para quem altera outra conta, resposta sem `email` nem `password`, troca da própria senha

### Implementation for User Story 1

- [X] T024 [US1] Criar a migration de `invitations` em `infra/migrations/`, conforme `data-model.md`: `invitations.note`, `invitations.created_by`, `invitations.used_by`, `invitations.used_at` e `invitations.expires_at`
- [X] T025 [US1] Criar `models/invitation.js` com `create`, `findAll` e `findOneValidById`
- [X] T026 [US1] Trocar `create` em `models/user.js` por `createFromInvitation`, com a instrução única de `data-model.md` (Aceitar um convite), e atualizar `createUser` em `tests/orchestrator.js`
- [X] T027 [US1] Criar `pages/api/v1/invitations/index.js` e `pages/api/v1/invitations/[id]/index.js`
- [X] T028 [US1] Adaptar `pages/api/v1/users/index.js`, que também abre a sessão, e copiar `pages/api/v1/users/[username]/index.js`
- [X] T029 [P] [US1] Criar `infra/scripts/create-invitation.js` e `infra/scripts/make-curator.js`, importando só por caminho relativo `infra/database.js`, `infra/webserver.js` e `models/features.js` (os outros models usam caminhos absolutos, que o Node não resolve fora do Next.js)
- [X] T030 [P] [US1] Criar `pages/entrar.js` e `pages/convite/[id].js`, com "Mostrar senha" e formulário que mantém o que foi digitado
- [X] T031 [P] [US1] Criar `pages/conta.js` e `pages/privacidade.js`
- [X] T032 [US1] Criar `pages/index.js` com a apresentação para quem não tem sessão
- [X] T033 [US1] Criar `pages/curadoria/convites.js`: criar, copiar o link e ver quais foram usados

**Checkpoint**: alguém de fora abre um convite no celular, cria a conta e entra, sem ajuda.

---

## Phase 4: User Story 2 - Encontrar um lugar e decidir se vai (Priority: P1) 🎯 MVP

**Goal**: busca, filtros e a página do lugar.

**Independent Test**: roteiro US2 de `quickstart.md`, com os dados de `seed-dev.js`.

### Tests for User Story 2 ⚠️

- [X] T034 [P] [US2] Testar "aberto agora" em `tests/unit/models/place.test.js` com todos os casos de `data-model.md` (Aberto agora), além de campos ausentes e informação antiga
- [X] T035 [P] [US2] Testar `GET /places` em `tests/integration/api/v1/places/get.test.js`: 403 para anônimo, busca sem acento e fora de ordem, cada filtro, filtros combinados, valor inválido e lista vazia
- [X] T036 [P] [US2] Testar `GET /places/[slug]` em `tests/integration/api/v1/places/[slug]/get.test.js`: completo, só com o mínimo, inexistente, e rascunho com 404 para testador

### Implementation for User Story 2

- [X] T037 [US2] Criar a migration de `places` com `unaccent` em `infra/migrations/`, conforme `data-model.md`: unicidade de `places.slug`; tamanhos de `places.name` e `places.summary`; valores de `places.category`, `places.city`, `places.price_level` e `places.service_format`; `places.latitude` e `places.longitude` juntas; e o mínimo de `places.published_at`
- [X] T038 [US2] Criar `models/place.js` com `create`, `findOneBySlug`, `search`, `getOpenStatus`, `getMissingFields` e `isOutdated`
- [X] T039 [US2] Acrescentar `read:place` a `filterOutput` em `models/authorization.js` e `createPlace` a `tests/orchestrator.js`
- [X] T040 [US2] Criar `pages/api/v1/places/index.js` e `pages/api/v1/places/[slug]/index.js`, só com GET, e as regras dos parâmetros de busca em `models/validateRequest.js`
- [X] T041 [P] [US2] Criar `infra/scripts/seed-dev.js` com cinco lugares fictícios (completo, só o mínimo, nome longo, fechado por tempo indeterminado, aberto após a meia-noite), recusando-se a rodar em produção
- [X] T042 [P] [US2] Criar `components/OpenStatus.js`, `components/PriceLevel.js` e `components/PlaceCard.js`, com versão sem foto
- [X] T043 [US2] Mostrar em `pages/index.js`, para quem tem sessão, busca, filtros guardados no endereço da página, contagem, "Limpar filtros" e busca vazia
- [X] T044 [US2] Criar `pages/lugares/[slug].js` na ordem de `contracts/ui.md`, com "Como chegar", "Não informado", fonte, data e crédito das fotos

**Checkpoint**: o MVP pode ser mostrado a alguém com dados fictícios.

---

## Phase 5: User Story 3 - Cuidar do catálogo (Priority: P2)

**Goal**: cadastrar, verificar e publicar lugares pelo celular.

**Independent Test**: roteiro US3 de `quickstart.md`.

### Tests for User Story 3 ⚠️

- [X] T045 [P] [US3] Testar `POST /places` em `tests/integration/api/v1/places/post.test.js`: 403 para testador, rascunho por padrão, nomes iguais com endereços diferentes e cada campo inválido
- [X] T046 [P] [US3] Testar `PATCH /places/[slug]` em `tests/integration/api/v1/places/[slug]/patch.test.js`: publicar com o mínimo, publicar faltando dados, apagar dado do mínimo já publicado, despublicar

### Implementation for User Story 3

- [X] T047 [US3] Acrescentar a `models/validateRequest.js` as regras dos campos de `places`, com o formato de `places.opening_hours` e `places.photos`, e `places.verified_at` sem data futura, conforme `data-model.md`
- [X] T048 [US3] Acrescentar `update` e `getMissingRequiredFields` a `models/place.js`, com a lista do que falta na mensagem de erro, e os campos da curadoria a `filterOutput` em `models/authorization.js`
- [X] T049 [US3] Acrescentar POST a `pages/api/v1/places/index.js` e PATCH a `pages/api/v1/places/[slug]/index.js`
- [X] T050 [P] [US3] Montar `infra/data/places.json` com os 22 lugares e o `slug` de cada um, seguindo `data-model.md` (Importação dos 22 lugares), e baixar as fotos livres para `public/photos/`
- [X] T051 [US3] Criar `infra/scripts/import-places.js`, repetível sem duplicar, gravando tudo como rascunho e sem sobrescrever lugar já existente
- [X] T052 [US3] Criar `pages/curadoria/index.js` com rascunhos, publicados com lacunas e verificados há mais de 180 dias
- [X] T053 [P] [US3] Criar `components/OpeningHoursField.js`, com segundo turno e "Copiar para os dias úteis"
- [X] T054 [US3] Criar `components/PlaceForm.js`, `pages/curadoria/lugares/novo.js` e `pages/curadoria/lugares/[slug].js`, com "Verifiquei hoje", publicar, despublicar e aviso ao sair sem salvar

**Checkpoint**: dá para verificar e publicar um lugar pelo celular. A partir daqui, a verificação dos 22 lugares corre em paralelo.

---

## Phase 6: User Story 4 - Saber o que está acontecendo (Priority: P2)

**Goal**: agenda de hoje, da semana e do mês.

**Independent Test**: roteiro US4 de `quickstart.md`.

### Tests for User Story 4 ⚠️

- [X] T055 [P] [US4] Testar `GET /events` em `tests/integration/api/v1/events/get.test.js`: 403 para anônimo, período, cidade, evento de vários dias, sem término, encerrado e virada do dia em Fortaleza
- [X] T056 [P] [US4] Testar `POST /events` e `GET` e `PATCH /events/[slug]` em `tests/integration/api/v1/events/`: 403 para testador, sem lugar e sem endereço, término antes do início, encerrado com `is_over`

### Implementation for User Story 4

- [X] T057 [US4] Criar a migration de `events` em `infra/migrations/`, conforme `data-model.md`: `events.slug`, `events.city`, `events.price_level`, `events.ends_at` maior que `events.starts_at`, `events.place_id` ou `events.address` e o mínimo de `events.published_at`
- [X] T058 [US4] Criar `models/event.js` com `create`, `update`, `findOneBySlug`, `findAllInPeriod` e `findUpcomingByPlaceId`, e as regras de `events` em `models/validateRequest.js` e `models/authorization.js`
- [X] T059 [US4] Criar `pages/api/v1/events/index.js` e `pages/api/v1/events/[slug]/index.js`
- [X] T060 [US4] Acrescentar `upcoming_events` a `pages/api/v1/places/[slug]/index.js` e a seção de próximos eventos a `pages/lugares/[slug].js`
- [X] T061 [P] [US4] Criar `components/EventItem.js` e `pages/agenda/index.js`, com atalhos de período, filtro de cidade, grupos por dia e período vazio
- [X] T062 [P] [US4] Criar `pages/agenda/[slug].js`, com "Já aconteceu"
- [X] T063 [US4] Criar `components/EventForm.js`, `pages/curadoria/eventos/index.js`, `pages/curadoria/eventos/novo.js` e `pages/curadoria/eventos/[slug].js`
- [X] T064 [US4] Acrescentar a `infra/scripts/seed-dev.js` um evento de hoje sem término, um de vários dias e um encerrado

**Checkpoint**: um evento encerrado some sozinho e um de vários dias aparece até o último.

---

## Phase 7: User Story 5 - Contar o que está errado ou faltando (Priority: P3)

**Goal**: relatos de quem testa, tratados pela curadoria.

**Independent Test**: roteiro US5 de `quickstart.md`.

### Tests for User Story 5 ⚠️

- [X] T065 [P] [US5] Testar `tests/integration/api/v1/reports/`: 403 para anônimo ao criar e para testador ao listar, cada tipo, alvo faltando ou sobrando, rascunho como alvo, resolver
- [X] T066 [P] [US5] Testar o fluxo completo em `tests/integration/_use-cases/beta-flow.test.js`: convite, conta, busca, relato, correção e relato resolvido

### Implementation for User Story 5

- [X] T067 [US5] Criar a migration de `reports` em `infra/migrations/`, conforme `data-model.md`: `reports.user_id`, `reports.kind`, `reports.place_id`, `reports.event_id` e `reports.message`
- [X] T068 [US5] Criar `models/report.js` com `create`, `findAllOpen` e `resolve`, e as regras de `reports` em `models/validateRequest.js` e `models/authorization.js`
- [X] T069 [US5] Criar `pages/api/v1/reports/index.js` e `pages/api/v1/reports/[id]/index.js`
- [X] T070 [US5] Criar `components/ReportDialog.js` e ligá-lo a `pages/lugares/[slug].js`, `pages/agenda/[slug].js`, `pages/agenda/index.js`, `pages/conta.js` e à busca vazia de `pages/index.js`
- [X] T071 [US5] Criar `pages/curadoria/relatos.js`, com link para a edição do item e "Marcar como resolvido"

**Checkpoint**: o fluxo completo de T066 passa.

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: deixar pronto para convidar

- [X] T072 Conferir todas as telas com a lista "Conferir uma tela" de `quickstart.md` e corrigir em `pages/` e `components/`
- [ ] T073 Medir a lista de lugares em 4G, em produção, e corrigir se passar de 2 segundos em `pages/index.js` e `models/place.js`
- [ ] T074 [P] Restaurar uma cópia do banco de produção e registrar o passo a passo em `README.md`
- [ ] T075 Completar a lista "Decidir se dá para convidar" de `quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup → Foundational → histórias → Polish.** A fase 2 bloqueia todas as histórias.

### User Story Dependencies

| História | Precisa de | Por quê |
| :--- | :--- | :--- |
| US1 | Foundational | |
| US2 | Foundational | Nos testes, as contas são criadas pelo `orchestrator`; não depende de convite |
| US3 | US2 | Edita a tabela e o model de lugares |
| US4 | US2 | O evento pode apontar para um lugar; reaproveita as regras de publicação |
| US5 | US2 e US4 | O relato aponta para lugar ou evento |

Sem US4, a US5 ainda funciona para lugares: retire `reports.event_id` da migration e o acrescente depois.

### Within Each User Story

Teste → migration → model → rota → tela. Cada história vira um pull request.

### Parallel Opportunities

- US1 e US2 podem andar ao mesmo tempo depois da fase 2. As duas mexem em `pages/index.js`: combine quem cria o arquivo.
- US3 e US4 podem andar ao mesmo tempo depois da US2.
- Em cada fase, as tarefas [P] usam arquivos diferentes.

## Parallel Example: User Story 2

```bash
Task: "T034 Testar aberto agora em tests/unit/models/place.test.js"
Task: "T035 Testar GET /places em tests/integration/api/v1/places/get.test.js"
Task: "T036 Testar GET /places/[slug] em tests/integration/api/v1/places/[slug]/get.test.js"
```

## Implementation Strategy

1. **MVP**: Setup, Foundational, US1 e US2. Mostre a duas ou três pessoas com dados fictícios e ajuste.
2. **US3**, e comece a verificar os 22 lugares. É o trabalho mais demorado do beta e não depende de código novo.
3. **US4**, só se houver quem atualize a agenda toda semana.
4. **US5** e Polish.
5. Convide três pessoas, corrija o que travar e só então convide as outras.
