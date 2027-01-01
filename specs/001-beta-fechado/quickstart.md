# Quickstart: validar o beta fechado

Como rodar, conferir cada história e decidir se dá para convidar. As respostas esperadas estão em [contracts/api.md](contracts/api.md).

## Preparar

Precisa de Node.js 24 (a versão está em `.nvmrc`) e de Docker que rode **sem `sudo`**: `docker ps` deve funcionar.

```bash
npm install
npm run dev        # sobe o Postgres, aplica as migrations e abre em http://localhost:3000
npm test           # sobe os serviços e roda todos os testes
```

Primeiro acesso, em outro terminal:

```bash
npm run invitation:create                    # imprime o link do convite
npm run curator:add -- voce@exemplo.com      # depois de criar a conta
npm run seed:dev                             # lugares e eventos fictícios, só em desenvolvimento
```

Os testes apagam o banco inteiro a cada arquivo. Por isso usam um banco só deles, `test_db`, e a porta 3001. Pare o `npm run dev` antes: o Next.js não abre dois servidores na mesma pasta. Para repetir os testes a cada alteração, deixe `npm run test:server` em um terminal e `npm run test:watch` em outro.

**A fundação está pronta quando** `curl localhost:3000/api/v1/status` responde 200 e `npm test` passa.

## Validar cada história

### US1. Entrar com um convite

1. Crie um convite e abra o link em uma janela anônima.
2. Tente um e-mail já usado: a mensagem explica, o formulário continua preenchido.
3. Corrija e crie a conta: você cai na lista de lugares, já com a sessão aberta.
4. Abra o mesmo link de novo: "Este convite não vale mais".
5. Saia e abra `/lugares/qualquer-um`: a tela pede para entrar e, depois, volta para esse endereço.

### US2. Encontrar um lugar e decidir

1. Busque "padre cicero horto", sem acento: a Colina do Horto aparece.
2. Combine Cidade e "Aberto agora", abra um lugar e volte: os filtros continuam.
3. Busque "zzzz": a tela oferece limpar os filtros.
4. Abra um lugar só com o mínimo: preço, horário, contato e acessibilidade dizem "Não informado".
5. Abra um lugar com `closed_note`: o aviso aparece antes de tudo.
6. Toque em "Como chegar" no celular: o mapa abre com o destino certo.

### US3. Cuidar do catálogo

1. Importe os lugares: `npm run places:import`. Em um banco vazio, rode duas vezes: continuam 28, todos rascunhos (20 revisados documentalmente e oito pendentes). Se o banco já possuir os lugares, o importador preserva os registros existentes; veja as correções e fontes na [curadoria de 30/12/2026](../../docs/curadoria/2026-12-30/README.md).
2. No celular, tente publicar um sem fonte: a mensagem diz o que falta.
3. Complete, publique e confira como testador.
4. Apague o endereço de um lugar publicado: a alteração é recusada.

### US4. Agenda

1. Publique um evento de hoje sem término e outro de vários dias que já começou.
2. Em "Hoje", o de vários dias vem no topo, com "até".
3. Publique um evento que já terminou: ele não aparece na agenda, e o link direto diz "Já aconteceu".

### US5. Relatos

1. Busque um lugar inexistente e toque em "Sugerir este lugar": o termo já vem preenchido.
2. Relate um horário errado: a página do lugar não muda.
3. Como curador, abra o relato, corrija o lugar e marque como resolvido.

## Conferir uma tela

Antes de considerar uma tela pronta, no navegador:

- 320 px e desktop, nos temas claro e escuro;
- só com o teclado, com foco sempre visível;
- com zoom de 200% e com movimento reduzido;
- com um item completo, um só com o mínimo e um de nome longo;
- situação e erro compreensíveis sem depender da cor.

## Decidir se dá para convidar

- [ ] SC-001: 20 lugares publicados e verificados, dos quatro tipos, metade com foto real.
- [ ] SC-002: 6 eventos publicados para as quatro semanas seguintes.
- [ ] Uma pessoa definida para atualizar a agenda, com dia da semana marcado. Sem isso, o beta sai sem a agenda.
- [ ] Telas conferidas em um Android e em um iPhone reais.
- [ ] Backup do banco testado: restaurar uma cópia, não só gerar.
- [ ] SC-003: três pessoas entram primeiro, sem ajuda. O que travar é corrigido antes de convidar as outras.

## Avaliar o beta

Duas semanas depois do último convite, conte quem voltou com a [consulta pronta](data-model.md#contar-quem-voltou) e converse com cada pessoa:

1. Conta a última vez que você abriu o Cariri Cultural. O que você queria?
2. Encontrou? O que fez depois?
3. Precisou procurar algo em outro lugar? O quê?
4. Quando apareceu "Não informado", o que você achou?
5. Se ele sumisse amanhã, faria falta? Por quê?

Compare com SC-004 a SC-007 e registre o resultado na wiki, com as pessoas identificadas por código.
