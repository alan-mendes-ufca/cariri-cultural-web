# ADR 0002: Consulta pública, sem conta

- **Situação**: aceita
- **Data**: 01/01/2027
- **Vale para**: todo o produto. Substitui a US1 e os requisitos FR-001 a FR-006 e FR-029 da [especificação 001](../../specs/001-beta-fechado/spec.md)

## Contexto

O beta fechado exigia convite e conta para ver qualquer lugar. A conta servia para saber quem testou e quem relatou o quê. Para quem só quer decidir aonde ir, ela é um obstáculo, e um link compartilhado não abria para quem não tinha conta.

## Decisão

- Lugares e agenda publicados são abertos a todos. Rascunhos continuam visíveis só para a curadoria.
- Só quem administra tem conta. Ela é criada por `npm run curator:add`, e não pelo site.
- Convites, criação de conta e relatos ficam **desligados por enquanto**. As rotas, as tabelas e os testes continuam; nenhum papel tem a permissão. As telas de convite saíram e estão no histórico do Git.
- O login aceita 10 tentativas por endereço de IP a cada 15 minutos.
- O site continua fora dos buscadores (FR-009).

## Consequências

- SC-003 a SC-005, que contam contas, não podem mais ser medidos.
- Quem encontra um dado errado não tem como avisar pelo site. Relato anônimo pede proteção contra spam.
- O limite por IP não segura um ataque vindo de muitos endereços. A senha de quem administra precisa ser longa e única.

## Quando rever

Ao religar os relatos, ou quando uma função exigir conta, como salvar lugares. Para religar os convites, devolva as permissões em `models/features.js` e recupere as telas do histórico.
