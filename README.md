# Cariri Cultural

Catálogo de lugares e agenda de eventos do Cariri, com informação verificada para a pessoa decidir aonde ir.

**Situação**: no ar em [cariri-cultural-web.vercel.app](https://cariri-cultural-web.vercel.app). A consulta é pública, e só a curadoria tem conta.

## Documentação

O projeto usa Spec-Driven Development com o [Spec Kit](https://github.com/github/spec-kit) 1.5.1. Leia nesta ordem:

| Documento | Responde |
| :--- | :--- |
| [Constituição](.specify/memory/constitution.md) | Que princípios valem para tudo? |
| [Especificação](specs/001-beta-fechado/spec.md) | O que o beta faz, para quem e como saber se funcionou? |
| [Plano](specs/001-beta-fechado/plan.md) | Com que tecnologia e em que estrutura? |
| [Decisões técnicas](specs/001-beta-fechado/research.md) | Por que assim, e o que foi descartado? |
| [Decisões de produto](docs/adr/0001-catalogo-com-curadoria-propria.md) | Quem preenche o catálogo, e por quê? |
| [Acesso público](docs/adr/0002-consulta-publica-sem-conta.md) | Quem pode ver o quê, e por que os convites estão desligados? |
| [Modelo de dados](specs/001-beta-fechado/data-model.md) | Que tabelas, regras e consultas? |
| [API](specs/001-beta-fechado/contracts/api.md) e [telas](specs/001-beta-fechado/contracts/ui.md) | O que cada rota e cada tela entregam? |
| [Validação](specs/001-beta-fechado/quickstart.md) | Como conferir cada história e quando convidar? |
| [Tarefas](specs/001-beta-fechado/tasks.md) | O que fazer agora? |

A pesquisa com usuários e as regras do domínio ficam na [wiki](https://github.com/alan-mendes-ufca/cariri-cultural-web/wiki).

## Produção

A aplicação fica na Vercel, e o banco, no Neon, os dois em São Paulo.

- **Merge na `main`** aplica as migrations e publica. Se uma migration falhar, a versão anterior continua no ar.
- **Push em um pull request** gera um endereço de teste, com uma cópia do banco. As migrations não rodam nele: um pull request que muda o banco não funciona por completo no endereço de teste.

### Limpeza das branches de preview do Neon

A integração do Neon com a Vercel cria uma branch `preview/<nome da branch do Git>` para cada pull request. O plano gratuito do Neon aceita só 10 branches, e a integração não apaga essas cópias quando o pull request fecha.

O workflow [`.github/workflows/neon-preview-cleanup.yml`](.github/workflows/neon-preview-cleanup.yml) apaga a branch de preview correspondente quando o pull request é fechado, com ou sem merge. Ele nunca apaga a branch `main` nem a branch padrão do Neon. Se a branch de preview já não existir, o job segue sem falhar.

Para isso funcionar, o dono do repositório precisa criar uma chave de API no Neon e gravá-la no GitHub como o secret `NEON_API_KEY` (**Settings → Secrets and variables → Actions**). Sem esse secret, o workflow registra um aviso e encerra sem erro.

Para rodar um script no banco de produção, crie `.env.neon.local`, que o Git ignora, com `NODE_ENV=production`, `POSTGRES_HOST`, `POSTGRES_USER`, `POSTGRES_PASSWORD` e `POSTGRES_DB`. Os valores estão no painel do Neon. Por exemplo:

```bash
node --env-file=.env.neon.local infra/scripts/import-events.js
```

## Como trabalhar

Para rodar o projeto, siga a [validação](specs/001-beta-fechado/quickstart.md#preparar).

No Claude Code, dentro desta pasta:

| Comando | Quando usar |
| :--- | :--- |
| `/speckit-analyze` | Conferir se especificação, plano e tarefas concordam entre si |
| `/speckit-implement` | Executar as tarefas. Peça uma fase por vez: `/speckit-implement Phase 1` |
| `/speckit-specify` | Começar a próxima funcionalidade, em `specs/002-...` |

O Spec Kit guarda a funcionalidade ativa em `.specify/feature.json`, que é local e não vai para o repositório. Em uma cópia nova, crie o arquivo com `{ "feature_directory": "specs/001-beta-fechado" }`.
