# Implementation Plan: Beta fechado

**Branch**: `001-beta-fechado` | **Date**: 2026-12-28 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-beta-fechado/spec.md`

## Summary

Aplicação web em que pessoas convidadas encontram lugares e eventos do Cariri com informação verificada, e curadores mantêm o catálogo pelo celular.

É uma só aplicação Next.js com Postgres, organizada como o clone-tabnews: rotas em `pages/api/v1`, lógica em `models/` como objetos de funções, SQL parametrizado e testes de integração contra um banco real. A interface usa componentes próprios que seguem os princípios do BEDS. Os motivos estão em [research.md](./research.md).

## Technical Context

**Language/Version**: JavaScript, Node.js 24

**Primary Dependencies**: Next.js 16.2.0 (Pages Router), React 19.2.4, next-connect 1.0.0, swr 2.4.1, pg 8.20.0, node-pg-migrate 7.6.1, bcryptjs 3.0.3, cookie 1.1.1, joi 18

**Storage**: PostgreSQL 16 com a extensão `unaccent`; fotos em `public/photos/`

**Testing**: Jest 30, com testes de integração por HTTP contra o servidor de desenvolvimento e o Postgres do Docker

**Target Platform**: navegadores atuais, no celular e no desktop; hospedagem na Vercel e no Neon

**Project Type**: aplicação web, com API e telas no mesmo projeto

**Performance Goals**: lista de lugares visível em até 2 segundos em conexão 4G

**Constraints**: a partir de 320 px; textos com contraste de 4,5:1; cálculos de data no fuso `America/Fortaleza`; sem serviço de e-mail

**Scale/Scope**: cerca de 20 pessoas, 50 lugares e 30 eventos; 6 tabelas, 14 rotas de API e 15 telas

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Princípio | Como o plano atende | Situação |
| :--- | :--- | :---: |
| I. Evidência antes de funcionalidade | Cada história cita a evidência ou diz que não a tem; "Fora desta versão" traz quando reavaliar | ✅ |
| II. Informação honesta | Fonte e data exigidas por `CHECK` no banco; `missing_fields` na resposta do lugar; crédito em cada foto | ✅ |
| III. Código simples e direto | Models como objetos de funções; SQL direto; uma dependência além da referência (Joi, em R3) | ✅ |
| IV. Testes contra o sistema real | Teste de integração por rota e de unidade para "aberto agora"; toda tarefa de rota tem a de teste antes | ✅ |
| V. Interface clara para todos | Medidas, cores e estados em [contracts/ui.md](./contracts/ui.md); conferência em [quickstart.md](./quickstart.md) | ✅ |
| VI. Privacidade por padrão | `authorization.filterOutput` em toda resposta; e-mail só para a própria pessoa; exclusão de conta prevista no modelo | ✅ |

Conferido de novo depois do desenho: sem exceções.

## Project Structure

### Documentation (this feature)

```text
specs/001-beta-fechado/
├── spec.md              # O que o produto faz e como saber se funcionou
├── plan.md              # Este arquivo
├── research.md          # Decisões técnicas e alternativas
├── data-model.md        # Tabelas, validações, regras calculadas e consultas
├── contracts/
│   ├── api.md           # Rotas, permissões e respostas
│   └── ui.md            # Telas, estados, cores e medidas
├── quickstart.md        # Como validar cada história e o lançamento
├── checklists/
│   └── requirements.md  # Qualidade da especificação
└── tasks.md             # Tarefas, por história
```

### Source Code (repository root)

```text
components/
├── ui/                  # Controles: Button, TextField, Select...
└── *.js                 # Composições: PlaceCard, OpenStatus, ReportDialog...
infra/
├── compose.yaml
├── controller.js        # Sessão, permissão e tratamento de erros
├── database.js
├── errors.js
├── webserver.js
├── data/places.json     # Os 22 lugares pesquisados
├── migrations/
└── scripts/             # create-invitation, make-curator, import-places, seed-dev
models/
├── authentication.js
├── authorization.js
├── event.js
├── features.js          # Permissões de cada papel
├── invitation.js
├── migrator.js
├── password.js
├── place.js
├── report.js
├── session.js
├── user.js
└── validateRequest.js
pages/
├── api/v1/              # Um index.js por rota
├── index.js             # Apresentação ou lista de lugares
├── lugares/[slug].js
├── agenda/
├── convite/[id].js
├── entrar.js
├── conta.js
├── privacidade.js
└── curadoria/
public/photos/
styles/global.css        # Variáveis de cor e medida
tests/
├── integration/         # Espelha pages/api/v1; fluxos em _use-cases/
├── unit/models/
└── orchestrator.js
```

**Structure Decision**: um projeto só, na raiz, com a mesma divisão do clone-tabnews. As pastas `components/`, `styles/`, `public/photos/` e `infra/data/` são acréscimos, porque a referência quase não tem interface nem dados iniciais.

## Limites aceitos no beta

Servem para 20 pessoas convidadas e **precisam ser resolvidos antes de abrir ao público**:

- não há confirmação de e-mail nem recuperação de senha;
- não há limite de tentativas de login;
- as páginas de lugar e evento são montadas no navegador, então o link compartilhado aparece sem foto nem título;
- cada consulta abre uma conexão com o banco;
- o nome, a pesquisa e os dados vêm de um trabalho em equipe: combinar o uso com as outras pessoas.

## Complexity Tracking

Nenhuma exceção à constituição.
