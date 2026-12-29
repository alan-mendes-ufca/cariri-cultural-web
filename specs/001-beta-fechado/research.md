# Research: Beta fechado

As decisões técnicas da funcionalidade, com o motivo e o que foi descartado. Versões e licenças conferidas em 28/12/2026.

## R1. Uma aplicação web em Next.js

**Decision**: uma única aplicação Next.js (Pages Router, JavaScript), com a API em `pages/api/v1` e as telas em `pages/`. Projeto pensado primeiro para o celular. As telas buscam dados com `swr`, como na referência.

**Rationale**: o beta vai para pessoas próximas, e mandar um link custa menos do que pedir uma instalação. Nada na especificação depende de recurso nativo do aparelho. Fica um repositório, um deploy e uma linguagem.

**Alternatives considered**:

- *Aplicativo em Expo*: o código que já existe depende de instalação e atualização em cada celular, e as referências escolhidas são para web.
- *API e site separados*: dois deploys e CORS sem ganho para 20 pessoas.

**Consequência**: sem uso offline e sem notificações.

## R2. Repositório próprio

**Decision**: o produto nasce em `cariri-cultural-web`. O `cariri-cultural-app` fica como fonte de dados.

**Rationale**: mudam o banco, a organização do código, o cliente e o modelo de dados. Sobraria pouco para evoluir no lugar.

**O que vem de lá**: os 22 lugares pesquisados (`api/infra/seed.js`) e os créditos das fotos livres (`api/infra/fotos-commons.json`). As regras de aberto/fechado, busca sem acento e dado antigo são reescritas a partir de [data-model.md](data-model.md).

**Alternatives considered**: evoluir o repositório atual. Quase todos os arquivos seriam trocados.

## R3. Backend no estilo do clone-tabnews

**Decision**: seguir a organização, os nomes e os padrões do [clone-tabnews](https://github.com/filipedeschamps/clone-tabnews), com estas diferenças:

| Diferença | Motivo |
| :--- | :--- |
| `models/validateRequest.js`, com Joi | O cadastro de lugar tem mais de 20 campos. O padrão já é usado no projeto nextlab |
| Chaves estrangeiras no banco | Evento aponta para lugar; relato aponta para os dois |
| Convite no lugar da ativação por e-mail | Ver R7. Dispensa `infra/email.js` e o mailcatcher |

**Rationale**: padrão conhecido de quem mantém o projeto, e boa parte de `infra/`, usuários, sessões e testes já vem pronta. A licença é MIT e pede só que o aviso acompanhe os arquivos copiados.

**Alternatives considered**: ORM e rotas do App Router. Ambos afastam o código da referência sem resolver um problema do beta.

**Consequência**: `database.query` abre uma conexão por consulta. Serve ao beta; precisa ser medido antes da abertura ao público.

## R4. Princípios do BEDS com componentes próprios

**Decision**: adotar os princípios do [BEDS](https://github.com/meunomeebero/beds) e escrever os próprios controles, com CSS Modules e variáveis CSS.

| Princípio | Como vale aqui |
| :--- | :--- |
| Componentes, não páginas | `components/ui/` tem controles; cada página cuida do próprio layout |
| Sem atalhos de estilo | Componentes de `ui/` recebem `variant`, nunca `className` ou `style` |
| Uma geometria | Uma só tabela de alturas e raios |
| Uma cor de contraste, de propósito | Uma cor de marca, em poucos pontos; nunca em texto nem em fundo de botão |
| Uma ação principal por tela | No lugar, é "Como chegar" |
| Verdadeiro e acessível por padrão | Dado ausente aparece como ausente; foco visível, teclado e movimento reduzido |
| beUI primeiro | Antes de criar um controle, olhar a anatomia no [beUI](https://beui.dev), que é MIT |

**Rationale**: o repositório do BEDS não tem licença e avisa que ser público não concede uso do código. Além disso, a última versão publicada é a `0.3.0-rc.4`, enquanto o código principal já está na `rc.9`.

**Alternatives considered**:

- *Instalar o pacote*: sem permissão de uso. Vale reavaliar se o autor conceder licença.
- *Tailwind ou biblioteca de animação*: dependência a mais para cerca de dez controles. Elementos nativos (`<select>`, `<dialog>`, `<details>`) cobrem quase tudo.

**Cor de marca**: urucum, `#d9480f`. O contraste fica entre 3,9:1 e 4,3:1 nos fundos dos dois temas: serve para marcas e ícones, não para texto. Como a paleta anterior foi elogiada nos testes, mostrar a nova a duas ou três pessoas antes de fixá-la.

## R5. Lugares e eventos em duas tabelas

**Decision**: `places` guarda qualquer lugar visitável, com o tipo em uma coluna. `events` guarda o que tem data. Horários e fotos são `jsonb` do próprio registro. Publicação é uma data: `published_at` nulo é rascunho.

**Rationale**: são as duas perguntas de quem usa: onde ir e o que está acontecendo. Horários e fotos são sempre lidos e gravados junto com o lugar. Evento encerrado sai da agenda pela consulta, sem rotina de arquivamento.

**Alternatives considered**:

- *Uma tabela para tudo*: metade das colunas não se aplicaria a cada linha, e seriam necessárias travas para um evento não sediar outro.
- *Uma tabela por tipo de lugar*: consultas de busca e filtro teriam de unir todas.
- *Estados de publicação além de rascunho e publicado*: nenhuma tela precisa deles.

**Consequência**: o banco não valida o formato do `jsonb`; quem valida é `validateRequest`. Não há histórico do valor anterior de um campo.

## R6. Publicar com lacunas visíveis

**Decision**: exigir pouco, exigir verificação e mostrar o que falta. O mínimo está em FR-020.

**Rationale**: a regra anterior pedia todos os campos do tipo e três fotos. Nos 22 lugares pesquisados, 12 ficaram pendentes. Em 7 faltava um único item, que em 5 casos era foto. Ao mesmo tempo, restaurantes passaram com fotos ilustrativas, e 11 lugares não tinham data de verificação. Ela media preenchimento, não confiança.

**"Verificado"** quer dizer confirmado com o próprio lugar (visita, telefone, mensagem) ou em canal oficial dele. Agregadores, como Wanderlog e Tripadvisor, servem para descobrir o lugar, não para verificá-lo.

**Alternatives considered**: publicar só fichas completas. Esconderia lugares reais, principalmente os pequenos.

**A observar no beta**: se "Não informado" passa honestidade ou descuido.

## R7. Convite por link e permissões por `features`

**Decision**: o curador gera um link de uso único, válido por 7 dias, e envia por onde quiser. Papéis são conjuntos de `features`, como na referência.

**Rationale**: quem convida já conhece a pessoa. O link dispensa domínio e serviço de e-mail. Abrir ao público será acrescentar `read:place` e `read:event` ao visitante anônimo, sem reescrever rota.

**Alternatives considered**:

- *Ativação por e-mail*: exige serviço de envio só para provar que o endereço existe.
- *Senha única para todos*: não permite saber quem relatou nem quem voltou.

**Consequência**: não há recuperação de senha; um curador define uma provisória. Um link repassado serve a quem abrir primeiro.

## R8. Aceitar o convite em uma só instrução SQL

**Decision**: gastar o convite e criar a conta na mesma instrução, com CTE. O comando está em [data-model.md](data-model.md#aceitar-um-convite).

**Rationale**: `database.query` usa uma conexão por chamada, então não existe transação entre duas chamadas. Em uma instrução só, ou acontecem as duas coisas ou nenhuma. Testado com convite válido, usado, vencido, inexistente e com nome de usuário repetido.

**Alternatives considered**: duas chamadas com compensação em caso de erro (mais código e janela para falha); expor uma transação em `infra/database.js` (muda a referência por um único caso).

## R9. Hospedagem

**Decision**: aplicação na Vercel e Postgres no Neon.

**Rationale**: combinação já usada no nextlab. Cada branch ganha um endereço de teste.

**Alternatives considered**: servidor próprio. Traria backup, certificado e atualização para manter.

## R10. Fotos no repositório

**Decision**: as fotos ficam em `public/photos/` e entram por commit.

**Rationale**: são poucas dezenas e quem as adiciona tem acesso ao código. Upload pede armazenamento, limite de tamanho e moderação.

**Alternatives considered**: serviço de arquivos. Entra quando alguém sem acesso ao código precisar enviar fotos.
