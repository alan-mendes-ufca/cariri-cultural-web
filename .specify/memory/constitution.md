# Cariri Cultural Constitution

O Cariri Cultural ajuda a pessoa a decidir aonde ir no Cariri com informação verificada. Este documento diz o que toda especificação, plano e código precisam respeitar.

## Core Principles

### I. Evidência antes de funcionalidade

- Toda história de usuário DEVE citar a evidência que a sustenta ou se declarar como hipótese.
- Toda especificação DEVE dizer o que fica fora e quando reavaliar.
- Uma funcionalidade só entra se ajudar a responder à pergunta da versão em andamento.

**Por quê**: tempo e conteúdo são escassos. Cada função a mais disputa espaço com a qualidade do catálogo.

### II. Informação honesta

- Todo lugar ou evento publicado DEVE mostrar a fonte e a data da última verificação.
- Dado ausente DEVE aparecer como ausente. O sistema NÃO DEVE inventar, supor nem esconder a falta de horário, preço, contato ou acessibilidade.
- Foto DEVE ser do próprio lugar, com autor e licença. Imagem ilustrativa ou gerada NÃO DEVE representar um lugar.
- Nenhum relato altera o catálogo sem conferência de uma pessoa.

**Por quê**: a falta de informação confiável é o problema que o produto resolve.

### III. Código simples e direto

- A lógica DEVE ficar em módulos de funções e objetos simples. `class` só é usada em `infra/errors.js`.
- SQL DEVE ser escrito à mão e parametrizado, sem ORM.
- Uma rota DEVE poder ser lida de cima a baixo: sessão, permissão, ação, resposta.
- Dependência ou abstração nova DEVE ser justificada no plano. Se a plataforma resolve, use a plataforma.

**Por quê**: poucas pessoas mantêm o projeto. Código que se lê rápido se corrige rápido.

### IV. Testes contra o sistema real

- Toda rota DEVE ter teste de integração que faz a requisição HTTP e usa um Postgres de verdade, sem mocks.
- Toda permissão DEVE ter um teste do caso negado.
- Regra de cálculo, como "aberto agora", DEVE ter teste de unidade com os casos de borda da especificação.
- A mudança só entra com lint e testes passando.

**Por quê**: os testes precisam falhar quando a pessoa teria um problema, não quando o código muda de forma.

### V. Interface clara para todos

- Cada tela DEVE ter no máximo uma ação principal, e a informação vem antes da decoração.
- Texto DEVE ter contraste de pelo menos 4,5:1. Nenhum estado DEVE depender só da cor.
- Tudo DEVE funcionar por teclado, em 320 px de largura e com zoom de 200%.
- Toda tela que busca dados DEVE tratar carregamento, vazio e erro, sempre com um próximo passo.
- Controles são componentes próprios, com variantes. Páginas não alteram o estilo deles.

**Por quê**: nos testes de usabilidade, filtro escondido, texto fraco e tela sem saída fizeram pessoas desistirem.

### VI. Privacidade por padrão

- O sistema DEVE guardar só os dados pessoais de que precisa e dizer quais são.
- A API DEVE devolver apenas os campos que o papel de quem pede permite ver.
- Participante de pesquisa DEVE aparecer por código na documentação, nunca por nome.
- Senhas e segredos NÃO DEVEM entrar no repositório nem nos logs.

**Por quê**: quem testa são pessoas próximas, que confiaram seus dados ao projeto.

## Restrições técnicas

- **Uma aplicação**: Next.js com Pages Router e JavaScript. A API fica em `pages/api/v1` e as telas, em `pages/`.
- **Dados**: Postgres, com alterações de esquema só por migration.
- **Referência de backend**: [clone-tabnews](https://github.com/filipedeschamps/clone-tabnews). Na dúvida sobre organização, nome ou padrão, siga-o. O plano registra as diferenças. Os arquivos copiados mantêm o aviso da licença MIT.
- **Referência de interface**: princípios do [BEDS](https://github.com/meunomeebero/beds). O código dele não tem licença de uso, portanto NÃO DEVE ser copiado.
- **Idioma**: código, tabelas e rotas da API em inglês. Telas, endereços das páginas, mensagens e documentação em português do Brasil.

## Fluxo de desenvolvimento

1. O trabalho segue o Spec Kit: especificação, plano, tarefas, implementação.
2. A especificação descreve comportamento e não cita tecnologia. O plano decide a tecnologia.
3. Mudou o comportamento? A especificação muda no mesmo pull request que o código.
4. Cada pull request entrega uma história ou uma fase, com as tarefas marcadas em `tasks.md`.
5. Uma tela só está pronta depois da conferência descrita no `quickstart.md` da funcionalidade.
6. Evidência e regras de domínio ficam na [wiki do projeto](https://github.com/alan-mendes-ufca/cariri-cultural-web/wiki). A especificação cita, não repete.

## Governance

Esta constituição prevalece sobre especificações, planos e tarefas. Todo plano DEVE conter a verificação dos seis princípios, e toda exceção DEVE ser registrada em "Complexity Tracking" com o motivo e a alternativa descartada.

**Emendas** são feitas por pull request que explique o motivo e atualize os documentos afetados.

**Versões** seguem o formato semântico: MAJOR para remover ou inverter um princípio, MINOR para acrescentar princípio ou seção, PATCH para esclarecer texto.

**Version**: 1.0.1 | **Ratified**: 2026-12-28 | **Last Amended**: 2026-12-29
