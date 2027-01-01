# Contrato: Telas

Web, a partir de 320 px. Os princípios de interface estão em [research.md](../research.md#r4-princípios-do-beds-com-componentes-próprios).

## Mapa

| Endereço | Quem vê | Conteúdo |
| :--- | :--- | :--- |
| `/` | Todos | **Lugares**: busca, filtros e lista |
| `/lugares/[slug]` | Todos | Página do lugar |
| `/agenda` e `/agenda/[slug]` | Todos | Agenda e página do evento |
| `/entrar` | Todos | Entrar, só para quem administra |
| `/conta` | Com conta | Nome, e-mail, trocar senha, sair |
| `/privacidade` | Todos | O que é guardado, por quê e como pedir exclusão |
| `/curadoria` | Curador | Lista de lugares |
| `/curadoria/lugares/novo` e `/curadoria/lugares/[slug]` | Curador | Formulário do lugar |
| `/curadoria/eventos`, `/curadoria/eventos/novo` e `/curadoria/eventos/[slug]` | Curador | Lista e formulário de eventos |
| `/curadoria/relatos` | Curador | Relatos abertos |

A navegação tem itens **com texto**: Lugares e Agenda. Nos testes, ícones sem rótulo causaram hesitação. "Conta" e "Curadoria" aparecem só para quem entrou. "Entrar" fica no rodapé.

## Entrar

- **Entrar**: e-mail e senha. "Só quem administra o site precisa entrar."
- **Conta**: nome de usuário e e-mail visíveis, trocar senha e sair.

## Lugares

De cima para baixo, depois de uma faixa com o título e a gravura do projeto:

1. Campo de busca: "Busque por nome, cidade ou assunto".
2. Filtros **sempre visíveis**: Tipo, em quatro botões lado a lado, Cidade, Preço e "Aberto agora". No celular eles encolhem, mas não se escondem. Nos testes, filtros escondidos não foram encontrados.
3. Contagem e saída: "12 lugares · Limpar filtros". O segundo trecho só aparece com filtro ativo.
4. Lista de cartões.

Os filtros ficam na URL (`/?city=Crato&open_now=true`), para que o botão voltar funcione.

**Cartão**: foto (ou o desenho do tipo), tipo e cidade, nome, resumo, aberto/fechado, preço e autor da foto. O cartão inteiro é um só link. No celular, todo cartão é horizontal, com ou sem foto: a imagem é uma faixa ao lado do texto.

**Busca vazia**: "Não encontramos 'casa de farinha'." Oferece limpar os filtros e "Sugerir este lugar", com o termo já preenchido no relato.

## Página do lugar

A ordem segue o que as pessoas disseram procurar primeiro.

1. Nome, tipo, cidade e fotos: a capa e, logo abaixo, até três miniaturas e um "+". Tocar em qualquer uma abre as fotos em tela cheia, e dá para deslizar entre elas.
2. **Agora**: "Aberto até 15h", "Fechado · abre hoje às 17h" (ou "amanhã", ou o dia da semana), "Horário não informado" ou o texto de `closed_note`.
3. **Preço** e observação.
4. **"Como chegar"**, a ação principal. Abre o Google Maps com as coordenadas ou, sem elas, com nome, endereço e cidade. Fica no mesmo cartão de "Agora" e do preço, ao lado do ícone de compartilhar, que usa o menu do aparelho ou copia o link.
5. Sobre, com regras, segurança, formato de atendimento e cardápio, quando houver.
6. Horários da semana, com o dia de hoje em destaque e "Em feriados, confirme antes".
7. **Acessibilidade**.
8. Contato. Cada canal mostra o número, o perfil ou o site, e é um link.
9. Próximos eventos no lugar, se houver.
10. "Verificado em 12/01/2027", as fontes, com link quando houver, e, se couber, "Pode ter mudado".
11. "Algo errado aqui?", que abre o relato, para quem tem a permissão.
12. Créditos das fotos: autor, aviso de adaptação, licença e fonte, na ordem em que elas aparecem.

Depois das fotos, **toda informação fica em um cartão**, com o mesmo fundo, borda e respiro. Nada fica solto no fundo da página, e não há cartão dentro de cartão.

O HTML já chega com o conteúdo público e com título, resumo e imagem para a prévia em aplicativos de mensagem. A imagem é a foto de capa sobre uma faixa com a marca, as bandeirinhas, o autor e a licença. Ela chega com 750 px de largura, para o link não pesar. Sem foto, e nas outras telas, vale `public/previa.jpg`. Rascunho nunca entra no HTML: só a API o entrega, e à curadoria.

Os itens 2, 3, 8 e a acessibilidade aparecem **mesmo vazios**, com "Não informado · Você sabe? Conte pra gente". As outras seções somem quando não há conteúdo.

## Agenda

Atalhos "Hoje", "Esta semana" e "Este mês", filtro de cidade e lista em linha do tempo: a data de cada dia em um bloco, um traço ligando os dias e um ponto para cada evento a mais no dia. Abre em "Este mês". Cada item mostra horário, título, lugar e preço; "Entrada não informada" quando faltar. "Esta semana" vai de hoje a domingo.

Evento de vários dias aparece uma vez, no topo, com "De 27/01 até 02/02". Conta como de vários dias o que dura 24 horas ou mais: uma festa que atravessa a madrugada é de uma noite só. Sem término informado, mostra só o início. Página de evento encerrado diz "Já aconteceu".

Vazia: "Nenhum evento confirmado para hoje", com atalho para o próximo período (depois do mês, "Próximo mês") e "Sabe de algum? Conte pra gente".

## Curadoria

- **Navegação** entre Lugares, Eventos, Relatos e Convites.
- **Lista** de lugares em três grupos que pedem trabalho: rascunhos, verificados há mais de 180 dias e publicados com lacunas. Mostra o que falta em cada um. Um quarto grupo, no fim, traz os completos.
- **Eventos**: rascunhos, de qualquer data, e publicados que ainda não terminaram.
- **Um formulário** por lugar e outro por evento, em uma página, na mesma ordem da tela pública. Os campos do mínimo vêm marcados. Ações: "Salvar" e "Publicar" ou "Despublicar".
- "Verifiquei hoje" preenche a data; a fonte precisa ser escrita.
- Horários: uma linha por dia, com "copiar para os dias úteis" e segundo turno opcional.
- Sair com alteração não salva pede confirmação.
- **Relatos** abertos, com link para a edição do item. **Convites**: criar, copiar o link e ver quais foram usados.

## Estados

Toda tela que busca dados trata quatro estados: carregando (contorno do conteúdo, sem spinner de página inteira), vazio, erro com "Tentar de novo" e sessão vencida, que leva a `/entrar` e depois volta. Erros mostram `message` e `action` da API. Um formulário que falha **mantém o que foi digitado**.

## Aparência

| Token | Claro | Escuro | Uso |
| :--- | :--- | :--- | :--- |
| `--bg` | `#faf8f6` | `#141313` | Fundo |
| `--surface` | `#ffffff` | `#1e1d1c` | Cartão, campo |
| `--text` | `#1c1817` | `#f5f3f2` | Texto principal |
| `--text-secondary` | `#695955` | `#b0a8a4` | Texto de apoio |
| `--border` | `#eae2dd` | `#383432` | Divisões |
| `--control-border` | `#8f7f7a` | `#8a817d` | Caixa de marcação, foco |
| `--brand` | `#d9480f` | `#d9480f` | Filtro ativo, página atual |
| `--success` | `#15803d` | `#4ade80` | "Aberto" |
| `--warning` | `#92400e` | `#fde68a` | "Pode ter mudado" |
| `--error` | `#b3261e` | `#ffb4ab` | Erro |

Todas as cores de texto passam de 4,5:1 sobre `--bg` e `--surface`. A marca fica perto de 4:1: **não usar em texto**. O tema segue o do sistema até a pessoa usar o botão do cabeçalho. A escolha fica só no navegador dela e vale antes de a página ser desenhada, sem piscar.

**Marca**: um soldadinho-do-araripe, ave que só existe na Chapada do Araripe, nas cores da gravura (`public/logo.svg`). Não muda com o tema e acompanha o nome do projeto.

| Medida | Valor |
| :--- | :--- |
| Fonte do texto | Inter, via `next/font`; texto 16/24, apoio 14/20 |
| Fonte dos títulos | Bricolage Grotesque, via `next/font`, só em `h1`, `h2` e no nome do projeto |
| Título da página | 30/34 no celular, 38/42 no desktop, peso 750 |
| Botão e filtro | 40 px de altura, pílula; 44 px em tela de toque |
| Campo | 44 px, texto de 16 px (evita o zoom automático do iOS) |
| Cartão | Borda de 1 px, raio 16, sem sombra |
| Largura | Lista até 1040 px; lugar, evento e formulário até 760 px |

**Controles em `components/ui/`**: `Button`, `TextField`, `TextArea`, `Select`, `FilterToggle`, `Notice`, `EmptyState`, `Skeleton`, `Dialog` e `TextLink`. Nenhum aceita `className` ou `style`. Composições como `PlaceCard` e `OpenStatus` ficam em `components/`.

**Imagens**: foto é sempre do próprio lugar, com autor e licença. A gravura, as bandeirinhas e os desenhos de tipo (`components/Icon.js` e `components/Motif.js`) são decoração: nunca representam um lugar e sempre acompanham texto.

A conferência de cada tela está em [quickstart.md](../quickstart.md#conferir-uma-tela).
