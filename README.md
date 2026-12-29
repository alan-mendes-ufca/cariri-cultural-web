# Cariri Cultural

Catálogo de lugares e agenda de eventos do Cariri, com informação verificada para a pessoa decidir aonde ir.

**Situação**: contas, convites, lugares, agenda, relatos e curadoria funcionam em desenvolvimento. Faltam a publicação na internet e o conteúdo verificado para o beta fechado com pessoas próximas.

## Documentação

O projeto usa Spec-Driven Development com o [Spec Kit](https://github.com/github/spec-kit) 1.5.1. Leia nesta ordem:

| Documento | Responde |
| :--- | :--- |
| [Constituição](.specify/memory/constitution.md) | Que princípios valem para tudo? |
| [Especificação](specs/001-beta-fechado/spec.md) | O que o beta faz, para quem e como saber se funcionou? |
| [Plano](specs/001-beta-fechado/plan.md) | Com que tecnologia e em que estrutura? |
| [Decisões técnicas](specs/001-beta-fechado/research.md) | Por que assim, e o que foi descartado? |
| [Decisões de produto](docs/adr/0001-catalogo-com-curadoria-propria.md) | Quem preenche o catálogo, e por quê? |
| [Modelo de dados](specs/001-beta-fechado/data-model.md) | Que tabelas, regras e consultas? |
| [API](specs/001-beta-fechado/contracts/api.md) e [telas](specs/001-beta-fechado/contracts/ui.md) | O que cada rota e cada tela entregam? |
| [Validação](specs/001-beta-fechado/quickstart.md) | Como conferir cada história e quando convidar? |
| [Tarefas](specs/001-beta-fechado/tasks.md) | O que fazer agora? |

A pesquisa com usuários e as regras do domínio ficam em `cariri-cultural-web.wiki`, na pasta ao lado. Os links para a wiki funcionam com as duas pastas lado a lado.

## Como trabalhar

Para rodar o projeto, siga a [validação](specs/001-beta-fechado/quickstart.md#preparar).

No Claude Code, dentro desta pasta:

| Comando | Quando usar |
| :--- | :--- |
| `/speckit-analyze` | Conferir se especificação, plano e tarefas concordam entre si |
| `/speckit-implement` | Executar as tarefas. Peça uma fase por vez: `/speckit-implement Phase 1` |
| `/speckit-specify` | Começar a próxima funcionalidade, em `specs/002-...` |

O Spec Kit guarda a funcionalidade ativa em `.specify/feature.json`, que é local e não vai para o repositório. Em uma cópia nova, crie o arquivo com `{ "feature_directory": "specs/001-beta-fechado" }`.
