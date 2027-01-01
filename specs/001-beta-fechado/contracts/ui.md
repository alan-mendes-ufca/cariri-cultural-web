# Contrato: Telas

Web, a partir de 320 px. Os princípios de interface estão em [research.md](../research.md#r4-princípios-do-beds-com-componentes-próprios).

## Mapa

| Endereço | Quem vê | Conteúdo |
| :--- | :--- | :--- |
| `/` | Anônimo | Apresentação em uma frase, "Entrar" e o aviso de beta fechado |
| `/` | Com conta | **Lugares**: busca, filtros e lista |
| `/lugares/[slug]` | Com conta | Página do lugar |
| `/agenda` e `/agenda/[slug]` | Com conta | Agenda e página do evento |
| `/entrar`, `/convite/[id]` | Anônimo | Entrar; aceitar convite |
| `/conta` | Com conta | Nome, e-mail, trocar senha, sair |
| `/privacidade` | Todos | O que é guardado, por quê e como pedir exclusão |
| `/curadoria` | Curador | Lista de lugares |
| `/curadoria/lugares/novo` e `/curadoria/lugares/[slug]` | Curador | Formulário do lugar |
| `/curadoria/eventos`, `/curadoria/eventos/novo` e `/curadoria/eventos/[slug]` | Curador | Lista e formulário de eventos |
| `/curadoria/relatos`, `/curadoria/convites` | Curador | Relatos abertos; convites |

A navegação tem três itens **com texto**: Lugares, Agenda e Conta. Nos testes, ícones sem rótulo causaram hesitação. "Curadoria" aparece só para curadores.

## Entrar e criar conta

- **Apresentação**: uma frase sobre o produto, "Entrar" e "O beta é só para pessoas convidadas". Abaixo, três fotos de lugares, com autor, licença e fonte.
- **Convite**: nome de usuário, e-mail e senha, com "Mostrar senha". Depois de criar, a pessoa cai na lista de lugares.
- **Convite que não vale mais**: "Este convite não vale mais. Peça um novo a quem te convidou."
- **Entrar**: e-mail e senha. "Esqueceu a senha? Fale com quem te convidou."
- **Conta**: nome de usuário e e-mail visíveis, trocar senha e sair.

## Lugares

De cima para baixo, depois de uma faixa com o título e a gravura do projeto:

1. Campo de busca: "Busque por nome, cidade ou assunto".
2. Filtros **sempre visíveis**, em uma linha que quebra: Cidade, Tipo, Preço e "Aberto agora". Nos testes, filtros escondidos não foram encontrados.
3. Contagem e saída: "12 lugares · Limpar filtros". O segundo trecho só aparece com filtro ativo.
4. Lista de cartões.

Os filtros ficam na URL (`/?city=Crato&open_now=true`), para que o botão voltar funcione.

**Cartão**: foto (ou bloco com o nome e o desenho do tipo), nome, tipo e cidade, resumo, aberto/fechado, preço e autor da foto. O cartão inteiro é um só link.

**Busca vazia**: "Não encontramos 'casa de farinha'." Oferece limpar os filtros e "Sugerir este lugar", com o termo já preenchido no relato.

## Página do lugar

A ordem segue o que as pessoas disseram procurar primeiro.

1. Nome, tipo, cidade e foto de capa, com crédito.
2. **Agora**: "Aberto até 15h", "Fechado · abre segunda às 11h", "Horário não informado" ou o texto de `closed_note`.
3. **Preço** e observação.
4. **"Como chegar"**, a ação principal. Abre o Google Maps com as coordenadas ou, sem elas, com nome, endereço e cidade.
5. As outras fotos, com crédito. Cada uma abre inteira.
6. Sobre.
7. **Antes de ir**: regras, acessibilidade, segurança, formato de atendimento e cardápio.
8. Horários da semana, com "Em feriados, confirme antes".
9. Contato. Cada canal é um link (`tel:`, WhatsApp, Instagram, site).
10. Próximos eventos no lugar, se houver.
11. "Verificado em 12/01/2027 · Telefone, com a recepção" e, se couber, "Pode ter mudado".
12. "Algo errado aqui?", que abre o relato.

Os itens 2, 3, 9 e a acessibilidade aparecem **mesmo vazios**, com "Não informado · Você sabe? Conte pra gente". As outras seções somem quando não há conteúdo.

## Agenda

Atalhos "Hoje", "Esta semana" e "Este mês", filtro de cidade e lista agrupada por dia. Cada item mostra horário, título, lugar e preço; "Entrada não informada" quando faltar. "Esta semana" vai de hoje a domingo.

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
| `--brand` | `#d9480f` | `#d9480f` | Filtro ativo, detalhe do logo |
| `--success` | `#15803d` | `#4ade80` | "Aberto" |
| `--warning` | `#92400e` | `#fde68a` | "Pode ter mudado" |
| `--error` | `#b3261e` | `#ffb4ab` | Erro |

Todas as cores de texto passam de 4,5:1 sobre `--bg` e `--surface`. A marca fica perto de 4:1: **não usar em texto**. O tema segue o do sistema; não há botão de troca no MVP.

| Medida | Valor |
| :--- | :--- |
| Fonte | Inter, via `next/font`; texto 16/24, apoio 14/20 |
| Título da página | 26/32 no celular, 30/36 no desktop, peso 500 |
| Botão e filtro | 40 px de altura, pílula; 44 px em tela de toque |
| Campo | 44 px, texto de 16 px (evita o zoom automático do iOS) |
| Cartão | Borda de 1 px, raio 16, sem sombra |
| Largura | Lista até 1040 px; lugar, evento e formulário até 760 px |

**Controles em `components/ui/`**: `Button`, `TextField`, `TextArea`, `Select`, `FilterToggle`, `Notice`, `EmptyState`, `Skeleton`, `Dialog` e `TextLink`. Nenhum aceita `className` ou `style`. Composições como `PlaceCard` e `OpenStatus` ficam em `components/`.

**Imagens**: foto é sempre do próprio lugar, com autor e licença. A gravura, as bandeirinhas e os desenhos de tipo (`components/Icon.js`) são decoração: nunca representam um lugar e sempre acompanham texto.

A conferência de cada tela está em [quickstart.md](../quickstart.md#conferir-uma-tela).
