# Feature Specification: Beta fechado

**Feature Branch**: `001-beta-fechado`

**Created**: 2026-12-28

**Status**: Draft

**Input**: "Construir um MVP em beta fechado para que pessoas próximas testem o aplicativo."

> **Mudou em 01/01/2027**: a consulta é pública, e convites e relatos estão desligados. Com isso, lugares e eventos também podem ser compartilhados. O [ADR 0002](../../docs/adr/0002-consulta-publica-sem-conta.md) prevalece sobre a US1, FR-001 a FR-006 e FR-029.

## A pergunta do beta

> **Com o Cariri Cultural, a pessoa decide aonde ir sem precisar completar a informação no Instagram ou no Google Maps?**

Quem mora no Cariri ou passa por aqui descobre lugares por redes sociais e por conhecidos, e muitas vezes não encontra o básico para decidir. No survey, 62% já deixaram de visitar um lugar por falta de informação suficiente ou confiável. O que mais importa antes de ir é localização (24 de 29), horário (22) e preço (20).

Evidência completa: [survey](https://github.com/alan-mendes-ufca/cariri-cultural-web/wiki/Survey), [entrevistas](https://github.com/alan-mendes-ufca/cariri-cultural-web/wiki/Entrevistas) e [testes de usabilidade](https://github.com/alan-mendes-ufca/cariri-cultural-web/wiki/Testes-de-usabilidade).

## User Scenarios & Testing *(mandatory)*

Dois papéis: **testador**, a pessoa convidada, e **curador**, quem cuida do catálogo e também pode fazer tudo o que o testador faz.

### User Story 1 - Entrar com um convite (Priority: P1)

A pessoa recebe um link, cria a conta e já está dentro.

**Why this priority**: sem ela não há beta fechado. Também permite saber quem relatou o quê e conversar com quem testou.

**Evidência**: necessidade do beta, não da pesquisa. Nos testes, a conta que não refletia os dados da pessoa causou dúvida (T04, T09), e uma sentiu falta de poder ver a senha digitada (T03).

**Independent Test**: gerar um convite, abri-lo em um celular sem sessão, criar a conta, sair e entrar de novo.

**Acceptance Scenarios**:

1. **Dado** um curador, **quando** cria um convite, **então** recebe um link para copiar e enviar por onde quiser.
2. **Dado** um convite válido, **quando** a pessoa informa nome de usuário, e-mail e senha, **então** a conta é criada e ela já entra.
3. **Dado** um convite usado, vencido ou inexistente, **quando** alguém abre o link, **então** vê que ele não vale mais e como pedir outro, sem saber qual dos três casos é.
4. **Dado** um e-mail já cadastrado, **quando** a pessoa tenta criar a conta, **então** vê o que corrigir, não perde o que digitou e o convite continua válido.
5. **Dado** alguém sem conta, **quando** abre qualquer endereço do produto, **então** vê só a apresentação, a tela de entrar, o convite e a página de privacidade.
6. **Dado** uma pessoa com conta, **quando** abre "Conta", **então** vê os próprios dados, pode trocar a senha e pode sair.

---

### User Story 2 - Encontrar um lugar e decidir se vai (Priority: P1)

A pessoa busca ou filtra os lugares, abre um deles e encontra o que precisa: se está aberto, quanto custa e como chegar.

**Why this priority**: é a pergunta do beta.

**Evidência**: filtros por preço, cidade e tipo são a função mais pedida (21 de 29). Localização, horário e preço são as três informações mais procuradas. Regras do local fizeram falta em E05, T04 e T09.

**Independent Test**: com lugares publicados, pedir a alguém que escolha um lugar para sábado à noite e diga se está aberto, quanto custa e como chega.

**Acceptance Scenarios**:

1. **Dado** um lugar chamado "Estátua do Padre Cícero (Colina do Horto)", **quando** a pessoa busca "padre cicero horto", **então** ele aparece.
2. **Dado** a lista de lugares, **quando** a pessoa combina cidade, tipo, preço e "Aberto agora", **então** vê só os que atendem a tudo, quantos são e como limpar os filtros.
3. **Dado** filtros aplicados, **quando** a pessoa abre um lugar e volta, **então** os filtros continuam lá.
4. **Dado** uma busca sem resultado, **quando** a lista fica vazia, **então** a tela oferece limpar os filtros.
5. **Dado** um lugar aberto, **quando** a pessoa abre a página, **então** vê até que horas ele funciona. Se estiver fechado, vê quando abre.
6. **Dado** um lugar sem preço cadastrado, **quando** a pessoa abre a página, **então** lê "Não informado", e não um espaço vazio.
7. **Dado** qualquer lugar, **quando** a pessoa toca em "Como chegar", **então** o mapa abre com o destino preenchido.
8. **Dado** um lugar verificado há mais de 180 dias, **quando** a pessoa abre a página, **então** vê a data, a fonte e o aviso "Pode ter mudado".
9. **Dado** um lugar em reforma, **quando** a pessoa abre a página, **então** o aviso de fechado aparece antes de tudo, seja qual for o horário cadastrado.

---

### User Story 3 - Cuidar do catálogo (Priority: P2)

O curador cadastra, confere e publica lugares pelo celular, sem mexer em código.

**Why this priority**: o conteúdo é o maior risco do beta. Os primeiros lugares podem entrar por importação, mas cada correção depende desta história.

**Evidência**: o catálogo pequeno limitou os testes ("Só tem esse lugar?!", T08). Informação desatualizada é a maior dificuldade de 17,2% no survey.

**Independent Test**: abrir um rascunho no celular, completar os dados, publicar e ver a página como testador.

**Acceptance Scenarios**:

1. **Dado** um rascunho sem endereço nem fonte, **quando** o curador tenta publicar, **então** vê exatamente o que falta e nada é publicado.
2. **Dado** um rascunho com nome, tipo, cidade, resumo, endereço, fonte e data de verificação, **quando** o curador publica, **então** os testadores passam a vê-lo, mesmo sem foto, preço ou horário.
3. **Dado** um lugar publicado, **quando** o curador apaga um dado do mínimo, **então** a alteração é recusada até ele despublicar.
4. **Dado** um rascunho, **quando** um testador tenta abri-lo, **então** a página não existe para ele.
5. **Dado** a lista da curadoria, **quando** o curador a abre, **então** vê separados os rascunhos, os publicados com lacunas e os verificados há mais de 180 dias, com o que falta em cada um.
6. **Dado** alterações não salvas, **quando** o curador tenta sair da tela, **então** precisa confirmar.

---

### User Story 4 - Saber o que está acontecendo (Priority: P2)

A pessoa vê os eventos de hoje, da semana ou do mês, com preço, horário e local.

**Why this priority**: é a segunda forma de decidir aonde ir. Vem depois do catálogo porque depende de atualização toda semana.

**Evidência**: em eventos, o que mais falta é preço (12 de 29), calendário atualizado, horário e local, e divulgação antecipada (10 cada).

**Independent Test**: publicar um evento de uma noite e outro de vários dias e conferir a agenda antes, durante e depois de cada um.

**Acceptance Scenarios**:

1. **Dado** eventos publicados, **quando** a pessoa escolhe "Hoje", "Esta semana" ou "Este mês", **então** vê os eventos do período, agrupados por dia.
2. **Dado** um evento de 29/01 a 02/02, **quando** a pessoa abre a agenda em 31/01, **então** ele aparece uma vez, no topo, com "até 02/02".
3. **Dado** um evento encerrado, **quando** a pessoa abre a agenda, **então** ele não aparece. Pelo link direto, a página diz "Já aconteceu".
4. **Dado** um evento sem horário de término, **quando** a pessoa o vê, **então** aparece só o início, e ele fica na agenda até o fim daquele dia.
5. **Dado** um período sem eventos, **quando** a pessoa o escolhe, **então** a tela diz isso e oferece o próximo período.
6. **Dado** um lugar com evento marcado, **quando** a pessoa abre a página do lugar, **então** vê os próximos eventos dali.
7. **Dado** um curador, **quando** cadastra e publica um evento, **então** valem as mesmas regras de mínimo, fonte e data dos lugares.

---

### User Story 5 - Contar o que está errado ou faltando (Priority: P3)

A pessoa avisa que um dado está errado, sugere um lugar ou deixa um comentário. O curador confere e corrige.

**Why this priority**: melhora o catálogo e é o canal de retorno do beta. Fica por último porque, no início, a conversa direta com quem testa supre a falta.

**Evidência**: uma busca sem saída interrompeu uma sessão de teste (T09, gravidade alta). Contatos e preços desatualizados aparecem em E05.

**Independent Test**: relatar um horário errado, conferir que a página não mudou, corrigir como curador e resolver o relato.

**Acceptance Scenarios**:

1. **Dado** a página de um lugar ou evento, **quando** a pessoa toca em "Algo errado aqui?" e escreve, **então** o relato é enviado já ligado àquela página.
2. **Dado** uma busca por "casa de farinha" sem resultado, **quando** a pessoa toca em "Sugerir este lugar", **então** o relato abre com o termo preenchido.
3. **Dado** um relato enviado, **quando** alguém abre a página do lugar, **então** nada mudou até o curador corrigir.
4. **Dado** relatos abertos, **quando** o curador os abre, **então** vê quem enviou, sobre o quê, e consegue ir direto à edição e marcar como resolvido.

### Edge Cases

- **Horário que passa da meia-noite**: um bar que funciona das 18h às 2h está aberto à 1h30 do dia seguinte e fechado às 2h em ponto.
- **Dois turnos no dia**: entre o almoço e o jantar, a página diz que está fechado e quando reabre.
- **Aberto 24 horas**: a página diz isso, sem inventar hora de fechamento.
- **Feriado**: o sistema não conhece feriados. A página pede para confirmar antes.
- **Lugar sem coordenadas**: "Como chegar" usa nome, endereço e cidade.
- **Lugar sem foto**: o cartão funciona só com texto.
- **Filtro de preço**: lugar sem preço informado não aparece quando o filtro está ativo.
- **Duas pessoas com o mesmo convite**: só a primeira conta é criada.
- **Sessão vencida**: a pessoa entra de novo e volta para onde estava.
- **Falha de conexão**: a tela explica e oferece tentar de novo. Formulário mantém o que foi digitado.

## Requirements *(mandatory)*

### Functional Requirements

**Acesso (US1)**

- **FR-001**: O sistema DEVE exigir conta para consultar lugares e eventos. Sem conta, só ficam disponíveis a apresentação, a entrada, o convite e a privacidade.
- **FR-002**: Curadores DEVEM poder criar convites, com uma anotação opcional, e ver quais já foram usados.
- **FR-003**: Cada convite DEVE criar no máximo uma conta e valer por 7 dias.
- **FR-004**: Uma tentativa de cadastro que falha NÃO DEVE gastar o convite.
- **FR-005**: O sistema DEVE responder da mesma forma a convite usado, vencido e inexistente.
- **FR-006**: Criar a conta com o convite DEVE bastar para entrar, sem confirmação de e-mail.
- **FR-007**: A pessoa DEVE poder entrar, sair, ver os próprios dados e trocar a senha.
- **FR-008**: O sistema DEVE explicar que dados guarda, por quê e como pedir a exclusão.
- **FR-009**: Buscadores NÃO DEVEM indexar o beta. Aplicativos de mensagem PODEM ler lugares e eventos publicados, para mostrar a prévia do link.

**Lugares (US2)**

- **FR-010**: A busca DEVE considerar nome, cidade, resumo e palavras-chave, sem depender de acento, maiúsculas ou ordem.
- **FR-011**: A pessoa DEVE poder combinar os filtros de cidade, tipo, preço e "Aberto agora", sempre visíveis e preservados ao voltar.
- **FR-012**: A página do lugar DEVE mostrar, nesta ordem de destaque: situação de funcionamento, preço e como chegar.
- **FR-013**: O sistema DEVE calcular se o lugar está aberto, fechado ou sem horário informado, no horário local, e quando isso muda.
- **FR-014**: Um aviso de fechamento por tempo indeterminado DEVE prevalecer sobre os horários.
- **FR-015**: Horário, preço, contato e acessibilidade ausentes DEVEM aparecer como "Não informado".
- **FR-016**: A página DEVE mostrar fonte e data de verificação, e avisar quando passar de 180 dias.
- **FR-017**: Fotos DEVEM exibir autor e licença quando forem de terceiros.
- **FR-018**: Busca vazia DEVE sempre oferecer um próximo passo.

**Curadoria (US3)**

- **FR-019**: Curadores DEVEM poder cadastrar, editar, publicar e despublicar. Não há exclusão.
- **FR-020**: Publicar DEVE exigir nome, tipo, cidade, resumo, endereço, fonte e data de verificação, e nada além disso.
- **FR-021**: Se faltar algo do mínimo, o sistema DEVE listar o que falta.
- **FR-022**: Rascunhos DEVEM ser visíveis só para curadores.
- **FR-023**: O sistema DEVE mostrar aos curadores o que falta e o que envelheceu em cada lugar.
- **FR-024**: O sistema DEVE permitir carregar os 22 lugares já pesquisados, todos como rascunho.

**Agenda (US4)**

- **FR-025**: A agenda DEVE oferecer hoje, esta semana e este mês, com filtro de cidade.
- **FR-026**: Evento encerrado DEVE sair da agenda sozinho e continuar acessível pelo link.
- **FR-027**: Evento sem término informado DEVE valer até o fim do dia em que começa, sem exibir um término inventado.
- **FR-028**: Evento DEVE acontecer em um lugar do catálogo ou ter endereço próprio, e seguir as regras de publicação dos lugares.

**Relatos (US5)**

- **FR-029**: Testadores DEVEM poder relatar dado errado, sugerir lugar e enviar comentário livre.
- **FR-030**: Relatos NÃO DEVEM alterar o catálogo automaticamente.
- **FR-031**: Curadores DEVEM poder ver os relatos abertos e resolvê-los.

**Todas as telas**

- **FR-032**: As telas DEVEM funcionar de 320 px ao desktop, só com teclado, com zoom de 200% e nos temas claro e escuro.
- **FR-033**: Toda falha DEVE dizer o que aconteceu e o que fazer, sem termo técnico e sem apagar o que a pessoa digitou.

### Key Entities

- **Pessoa**: quem tem conta. Tem nome de usuário, e-mail e permissões.
- **Convite**: autoriza a criação de uma conta. Tem validade e registra quem o usou.
- **Lugar**: o que se visita: museu, igreja, parque, restaurante. Tem um tipo (cultura, fé, natureza ou comida), uma cidade, horários, preço, contato, regras, fotos, fonte e data de verificação. É rascunho ou publicado.
- **Evento**: o que tem data. Acontece em um lugar do catálogo ou em um endereço próprio. Segue as regras de publicação do lugar.
- **Relato**: mensagem de uma pessoa sobre um lugar, um evento ou o produto. Fica aberto até o curador resolver.

## Success Criteria *(mandatory)*

### Measurable Outcomes

**Para enviar os convites**

- **SC-001**: Há pelo menos 20 lugares publicados e verificados, dos quatro tipos, metade com foto real.
- **SC-002**: Há pelo menos 6 eventos publicados para as quatro semanas seguintes.
- **SC-003**: Três pessoas de fora do projeto criam a conta e abrem o primeiro lugar em menos de 2 minutos, no próprio celular, sem ajuda.

**Duas semanas depois do último convite**

- **SC-004**: Pelo menos 10 pessoas criaram conta.
- **SC-005**: Pelo menos 5 pessoas voltaram 7 dias ou mais depois de criar a conta.
- **SC-006**: Metade das pessoas ouvidas cita um lugar ou evento a que foi, ou quer ir, por causa do produto.
- **SC-007**: Existe uma lista do que ainda levou as pessoas ao Instagram ou ao Google Maps.

Se SC-005 e SC-006 falharem, o próximo passo é rever o conteúdo e a proposta, não acrescentar funcionalidades.

## Assumptions

- Testam de 10 a 20 pessoas, começando por quem já participou da pesquisa, com pelo menos três que nunca viram o projeto.
- Quem convida conhece a pessoa e fala com ela por mensagem. Por isso o sistema não envia e-mail, e senha esquecida se resolve com um curador.
- **Alguém atualiza a agenda toda semana.** Se ninguém puder, o beta sai sem US4: agenda vazia é pior do que agenda nenhuma.
- As cidades são as nove da Região Metropolitana do Cariri: Barbalha, Caririaçu, Crato, Farias Brito, Jardim, Juazeiro do Norte, Missão Velha, Nova Olinda e Santana do Cariri.
- O preço por pessoa tem quatro faixas: gratuito, até R$ 30, de R$ 31 a R$ 80 e acima de R$ 80.
- Dos 22 lugares já pesquisados, 9 estavam publicados e 3 desses sem data de verificação. Boa parte veio de agregadores, então todos precisam ser confirmados com o lugar ou em um canal oficial.
- As metas de SC-001 a SC-006 são propostas iniciais, sem histórico para comparar.

## Fora desta versão

| Funcionalidade | Por que fica fora | Quando reavaliar |
| :--- | :--- | :--- |
| Salvar lugares | Útil, mas não ajuda a responder à pergunta do beta | Primeira da fila depois do beta |
| Avaliações e comentários | Ficariam vazias com 20 pessoas e exigem moderação | Quando houver uso recorrente |
| Mapa e "Perto de mim" | A cidade já filtra bem dezenas de lugares | Se quem testar pedir |
| Roteiros | Nome e finalidade confundiram nos testes | Depois de "Salvar lugares" |
| Acesso para responsáveis pelos lugares | Nenhum foi ouvido; o catálogo é de curadoria própria ([ADR 0001](../../docs/adr/0001-catalogo-com-curadoria-propria.md)) | Depois de conversar com três |
| Assistente conversacional | Busca, filtros e agenda respondem às dúvidas mais citadas | Sem previsão |

Mais detalhes em [Ideias para depois](https://github.com/alan-mendes-ufca/cariri-cultural-web/wiki/Ideias-para-depois).
