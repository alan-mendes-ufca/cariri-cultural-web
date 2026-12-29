# Relatório de Pesquisa — Cariri Cultural

Datas de acesso: **2026-12-28** (lote inicial de 3 lugares) e **2026-12-29** (demais cidades e Parte A).

Foram pesquisados e gravados **34 lugares** em `docs/pesquisa/lugares.json`:
- **11 `rascunho_existente`** (todos os 11 itens da Parte A).
- **23 `novo`** (Parte B — dentro do limite de até 25 lugares novos).
- **27 de 34** possuem todos os dados mínimos para conferência e publicação (`name`, `category`, `city`, `summary`, `address` e fonte de nível 1).

## 1. Totais por cidade e por categoria

### Por cidade
| Cidade | Parte A (`rascunho_existente`) | Parte B (`novo`) | Total |
| :--- | :---: | :---: | :---: |
| Barbalha | 1 | 2 | 3 |
| Caririaçu | 0 | 2 | 2 |
| Crato | 1 | 2 | 3 |
| Farias Brito | 0 | 3 | 3 |
| Jardim | 0 | 3 | 3 |
| Juazeiro do Norte | 9 | 0 | 9 |
| Missão Velha | 0 | 3 | 3 |
| Nova Olinda | 0 | 3 | 3 |
| Santana do Cariri | 0 | 5 | 5 |
| **Total** | **11** | **23** | **34** |

### Por categoria
| Categoria | Quantidade |
| :--- | :---: |
| `comida` | 11 |
| `cultura` | 8 |
| `fe` | 7 |
| `natureza` | 8 |
| **Total** | **34** |

## 2. Quadro de conferência por lugar

| Nome | Cidade | Status | Categoria | Prontidão Nível 1 | O que falta | O que confirmar por telefone / navegador |
| :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| Parque Estadual Sítio Fundão | Crato | `rascunho_existente` | `natureza` | Sim | Rua/número exatos, coords, contato, horários, preço, regras, acessibilidade, segurança, foto | Abrir páginas da SEMA em navegador (falha TLS no script). Confirmar se está aberto ao público em geral ou exige autorização prévia (Geopark sem data diz fechado; Prefeitura do Crato 16/03/2026 registra trilhas ativas), horário, gratuidade e telefone local |
| Pizzaria Santana | Crato | `novo` | `comida` | Sim | Coords, telefone fixo, Instagram, preço, `service_format`, acessibilidade, foto | Páginas oficiais sem data e Webnode com textos de modelo: confirmar horário atual (18h–22h todos os dias), qual dos 3 WhatsApps está ativo (`+5588992395222`, `+5588992810447`, `+5588998049394`), se há salão/mesa e preços |
| Oficina Griffe do Vaqueiro (André Rocha Cardoso) | Crato | `novo` | `cultura` | Sim | Coords, horários, preço, acessibilidade, foto | Página Rotas CeART sem data: confirmar dias/horários de visitação, telefone `+5588999270967`, Instagram `@andre.griffedovaqueiro` e nome completo da avenida (`JPB de Menezes`) |
| Geossítio Cachoeira de Missão Velha | Missão Velha | `novo` | `natureza` | Sim | Coords, contato, horários, preço, regras, acessibilidade, segurança | Divergência na distância da sede: **3 km** (Geopark Araripe) vs. **6 km** (Prefeitura). Confirmar acesso, cobrança/gratuidade e contato da secretaria local. Conferir visualmente a foto candidata (`CC BY-SA 3.0`) |
| Geossítio Floresta Petrificada do Cariri | Missão Velha | `novo` | `natureza` | Sim | Coords, contato, horários, preço, regras, acessibilidade, segurança, foto | Página do Geopark sem data: confirmar acesso em área rural privada, sinalização, horários recomendados e eventual necessidade de guia |
| Igreja Matriz de São José | Missão Velha | `fe` | `fe` | Sim | Coords, horários, preço, regras, acessibilidade, foto | Ficha da Diocese de 2014: confirmar telefone `+558835421214`, endereço (Rua vs. Praça Monsenhor Horácio), horários de missas e abertura |
| Centro Cultural Dr. Raimundo de Oliveira Borges | Caririaçu | `novo` | `cultura` | Sim | `description`, coords, telefone, preço, regras, acessibilidade, foto | Página da Prefeitura sem data: confirmar número do imóvel, horário (seg–sex 8h–14h), programação aberta ao público, telefone (e-mail: `cultura@caririacu.ce.gov.br`) e história do espaço |
| Igreja Matriz de São Pedro | Caririaçu | `novo` | `fe` | Sim | `description`, coords, horários, preço, regras, acessibilidade, foto | Ficha da Diocese de 2014: confirmar telefone `+558835471292`, horários de missas e história |
| Museu Nosso Quixará | Farias Brito | `novo` | `cultura` | Sim | Horários (`opening_hours` nulo por falta dos dias), Instagram, site, foto | MuseusBr atualizado em 26/03/2024 (>12 meses). Divergência de endereço: Av. Treze de Maio, 20 (MuseusBr/espaço 1246) vs. nº 24 e Rua Antonio Ferreira de Lima, 47 (agente Mapa Cultural). Confirmar dias da semana (`08h–22h`), telefone (`+5588996053311` vs. `(88) 99801-4818`) e gratuidade |
| Igreja Matriz de Nossa Senhora da Conceição | Farias Brito | `novo` | `fe` | Sim | Coords, horários, preço, regras, acessibilidade, foto | Ficha da Diocese de 2014 e notícia de 2018: confirmar WhatsApp `+5588997111113`, missas e abertura |
| Pontal do Padre Cícero | Farias Brito | `novo` | `fe` | Sim | Coords, contato, horários, preço, regras, acessibilidade, segurança, foto | Fontes de 2018 (Diocese) e PL 398/2023 (sem data): confirmar acesso atual, missas do dia 20, gratuidade e segurança |
| Museu Histórico Municipal Joaquim Pereira Neves | Jardim | `novo` | `cultura` | Sim | Telefone (formato antigo de 8 dígitos), horários, preço atual, acessibilidade, foto | MuseusBr atualizado em 26/03/2024 (>12 meses). Confirmar telefone (cadastro traz `(88) 8130-9012`, sem 9º dígito), dias/horários, gratuidade e pino no mapa (coordenadas idênticas às do museu vizinho no nº 35) |
| Museu de Ciências Naturais e de História Barra do Jardim | Jardim | `novo` | `cultura` | Sim | Horários, acervo detalhado, acessibilidade, foto | MuseusBr atualizado em 26/03/2024 (>12 meses). Confirmar se segue aberto, telefone `+558835551935`, horários, gratuidade e pino no mapa (coordenadas idênticas às do nº 43) |
| Igreja Matriz de Santo Antônio | Jardim | `novo` | `fe` | Sim | Bairro na ficha, `description`, coords, horários, preço, acessibilidade, foto | Ficha da Diocese de 2014: confirmar telefone `+558835551906`, bairro (Centro), missas e história |
| Point do Papai | Barbalha | `rascunho_existente` | `comida` | **Não** | Quase todos os campos (`address`, `source`, `description`, contato, horários, preço, `service_format`) | Nenhuma fonte de nível 1 ou 2 localizada (apenas diretórios de nível 3 com CNPJ `51.627.020/0001-28`, ativo em 11/2026 no bairro Mata dos Limas). Localizar canal oficial e confirmar tudo diretamente |
| Geossítio Riacho do Meio | Barbalha | `novo` | `natureza` | Sim | Coords, contato, horários, preço, regras, acessibilidade, segurança, foto | Página do Geopark sem data: confirmar acesso, horários, eventual cobrança, necessidade de guia e segurança das trilhas |
| Igreja Matriz de Santo Antônio | Barbalha | `novo` | `fe` | Sim | `description`, coords, horários, preço, acessibilidade, foto | Ficha da Diocese de 2014: confirmar telefones (`+558835321212` / `(88) 3532-1168`), missas, visitação e história |
| Geossítio Ponte de Pedra | Nova Olinda | `novo` | `natureza` | Sim | Coords, contato, horários, preço, regras, acessibilidade, segurança, foto | Página do Geopark sem data: confirmar acesso pela CE-292, sinalização, horários recomendados e segurança |
| Geossítio Pedra Cariri | Nova Olinda | `novo` | `natureza` | Sim | Coords, contato, horários, preço, regras, acessibilidade, segurança, foto | Página do Geopark sem data: confirmar se a Mina Triunfo permite visita livre ou apenas guiada/agendada e regras de segurança |
| Ateliê do Mestre Espedito Seleiro | Nova Olinda | `novo` | `cultura` | Sim | Coords, horários, preço, acessibilidade, foto | Divergência de endereço: Rua Avelino Feitoza, 386 (Rotas CeART, sem data) vs. Rua Monsenhor Tavares, 190 (site do filme de 2014). Confirmar endereço atual de visitação, horários e qual telefone está ativo |
| Geossítio Parque dos Pterossauros | Santana do Cariri | `novo` | `natureza` | Sim | Coords, contato, horários, preço, regras, acessibilidade, segurança, foto | Página do Geopark sem data: confirmar com a URCA/Museu de Paleontologia horários, agendamento e eventual cobrança |
| Geossítio Pontal da Santa Cruz | Santana do Cariri | `novo` | `natureza` | Sim | Coords, contato, horários, preço, regras, acessibilidade, segurança, foto | Páginas sem data (altitude citada como 750 m no Geopark e 800 m na Prefeitura): confirmar acesso, horários recomendados e segurança |
| Restaurante Pontal da Santa Cruz | Santana do Cariri | `novo` | `comida` | Sim | Coords, contato, Instagram, horários, preço, `service_format`, cardápio, foto | Páginas oficiais da Prefeitura e do Geopark sem data: confirmar se segue aberto, dias/horários, telefone/WhatsApp, formato e valores |
| Grupo de Rendeiras de Bilro de Santana do Cariri | Santana do Cariri | `novo` | `cultura` | Sim | Rua/número do Casarão, coords, horários, preço, acessibilidade, foto | Página Rotas CeART sem data: confirmar endereço exato do Casarão Cultural, horários, telefone `+5588996090142` e Instagram `@redescesarina` |
| Santuário da Menina Benigna | Santana do Cariri | `novo` | `fe` | Sim | Coords, contato, horários, preço, acessibilidade, foto | Matéria da Diocese de 2017 (>12 meses) e Prefeitura sem data: confirmar estrutura atual/obras, horários de abertura e contato paroquial |
| Budega Cariri | Juazeiro do Norte | `rascunho_existente` | `comida` | **Não** | Quase todos os campos (`address`, `source`, `description`, contato, horários, preço, `service_format`) | Nenhuma fonte nível 1/2 aberta (Instagram exige login). Conferir perfil manualmente e confirmar endereço (nível 3 cita Av. Plácido Aderaldo Castelo, 552), horários e preços |
| Caktus Restaurante | Juazeiro do Norte | `rascunho_existente` | `comida` | **Não** | `address`, contato, horários, preço, `service_format`, cardápio, foto | Apenas fonte nível 2 (G1 Ceará, 13/01/2023). Confirmar canal oficial, situação atual, endereço (nível 3 cita Av. Plácido Aderaldo Castelo, 740), horários e valores |
| Churrascaria Mão de Vaca | Juazeiro do Norte | `rascunho_existente` | `comida` | Sim | Coords, Instagram, preço, `service_format`, `menu_url`, foto | Site oficial é SPA React sem data: dados vieram do bundle público (`/assets/index-CPY0nz9k.js`). Confirmar no navegador e por telefone número (25 vs. 23 na Rua Rui Barbosa), horários (fecha terça), formato e valores |
| Flambeé Cariri | Juazeiro do Norte | `rascunho_existente` | `comida` | Sim | Coords, telefone fixo, preço, acessibilidade, foto | Site oficial WordPress ativo (assets de 2026), mas sem data explícita nas páginas: confirmar horário (ter–dom 18h–23h) e preços em reais (`/menu/` não informa valores) |
| Memorial Padre Cícero | Juazeiro do Norte | `rascunho_existente` | `cultura` | Sim | `opening_hours`, `rules` pós-reforma, site ativo, foto | **Reforma concluída:** reinaugurado em **24/03/2026** e reaberto ao público em **20/04/2026** (MuseusBr de 2024 ainda diz "Fechado"). Há **5 horários divergentes** entre fontes de 2024 e 2026 — confirmar horário definitivo, regras e telefone `+5588998211231` |
| Ponto do Peixe | Juazeiro do Norte | `rascunho_existente` | `comida` | **Não** | Quase todos os campos (`address`, `source`, `description`, contato, horários, preço, `service_format`) | Nenhuma fonte nível 1/2 localizada (e há homônimos em Barbalha). Conferir endereço real (nível 3 cita Pirajá), canal oficial, horários e preços |
| Restaurante Central da Picanha | Juazeiro do Norte | `rascunho_existente` | `comida` | **Não** | Coords, WhatsApp, Instagram, horários, preço, `service_format`, cardápio, foto | Fonte encontrada é convênio CAACE/OAB-CE de **05/07/2021** (>12 meses), não canal próprio de nível 1. Confirmar se segue aberto, telefones (`+558835718912` / `(88) 99657-0531`), horários e preços |
| Restaurante Coisas do Sertão | Juazeiro do Norte | `rascunho_existente` | `comida` | **Não** | Quase todos os campos (`address`, `source`, `description`, contato, horários, preço, `service_format`) | Nenhuma fonte nível 1/2 aberta (Instagram exige login). Confirmar manualmente `@sertaocoisas`, endereço (nível 3 cita Av. Padre Cícero, 3018/3020), horários e valores |
| Top Grill Steakhouse | Juazeiro do Norte | `rascunho_existente` | `comida` | **Não** | `address`, contato, horários, preço, cardápio, foto | Apenas matéria nível 2 (No Cariri Tem, 15/05/2022, >12 meses). Preços e horários de 2022 não foram copiados. Confirmar canal oficial (`@topgrillcariri`), endereço (nível 3 cita Av. Leão Sampaio, 1590), horários e valores atuais |

## 3. Observações sobre cobertura das cidades sem registros

- **Caririaçu (2 lugares):** A seção "Pontos Turísticos" de `caririacu.ce.gov.br` está vazia (`0 registros`). Foram incluídos apenas os 2 locais com fonte nível 1 verificável (Centro Cultural municipal e Igreja Matriz de São Pedro). Atrativos naturais como Cachoeira do Umari e o Museu Nogueira Machado não retornaram páginas de nível 1 legíveis.
- **Farias Brito (3 lugares):** As URLs padrão `unidadecultura.php` e `pontosturisticos.php` deram HTTP 404. Ainda assim, foram confirmados 3 locais com fontes de nível 1 (Ibram/MuseusBr, Diocese de Crato e Alece).
- **Jardim (3 lugares):** A seção "Pontos Turísticos" de `jardim.ce.gov.br` está vazia (`0 registros`), mas o Ibram/MuseusBr e a Diocese de Crato sustentaram 3 locais de nível 1.
- **Missão Velha (3 lugares):** Coberta com 2 geossítios do Geopark Araripe (um deles com foto livre candidata no Wikimedia Commons) e a Igreja Matriz de São José.

## 4. Candidatos descartados e duplicidades evitadas

- **Já publicados (não incluídos):** Arajara Park, Balneário do Caldas, Complexo Mirante do Caldas, Catedral Nossa Senhora da Penha, Centro Cultural do Cariri Sérvulo Esmeraldo, Basílica Santuário Nossa Senhora das Dores, Centro de Cultura Popular Mestre Noza, Estátua do Padre Cícero (Colina do Horto), Sirigado do Pedro, Fundação Casa Grande e Museu de Paleontologia Plácido Cidade Nuvens.
- **Museu / Casa de Cultura e Saberes Rosemberg Cariry (Farias Brito):** funciona no mesmo conjunto institucional mantido pela Associação Cultural Curumins do Sertão que o **Museu Nosso Quixará** — mantido como um único item para evitar duplicidade, com a divergência de numeração registrada em `review_notes`.
- **Restaurantes de nível 3 sem canal oficial (ex.: Cupim na Brasa em Barbalha):** o InstaDelivery retornou SPA sem conteúdo HTML legível sem JavaScript; evitou-se incluir novos estabelecimentos sem fonte nível 1 lida diretamente.
- **Fotos descartadas no Wikimedia Commons:**
  - `File:Cascata_de_Misión_Vieja_3.jpg` (resolução muito baixa: 160×120 px).
  - `File:Dino_Parque_da_Lourinhã_-_Portugal_(...).jpg` (outro país, não se trata do Parque dos Pterossauros em Santana do Cariri).
  - `File:Bandeira_Oficial_de_Missão_Velha.png` (bandeira municipal, não foto do atrativo).

## 5. Fontes que não abriram ou tiveram restrição

- **SEMA / Governo do Ceará (`www.ce.gov.br/sema/...`):** erro de validação TLS/SSL (`unable to get local issuer certificate`), impedindo leitura automatizada segura das páginas do Parque Estadual Sítio Fundão e de contatos.
- **Prefeitura de Farias Brito (`unidadecultura.php`, `pontosturisticos.php`):** HTTP 404.
- **Prefeitura de Crato (`mapaturistico.php`):** HTTP 404; `pontosturisticos.php` abriu vazio (`0 registros`).
- **Prefeitura de Jardim (`pontosturisticos.php`):** abriu vazio (`0 registros`); notícia sobre o Museu Joaquim Pereira Neves em `jardim.ce.gov.br` retornou HTTP 404.
- **Instagram (`instagram.com/...`):** não lido diretamente por exigir login / bloqueio automatizado.
- **SPAs sem dados em HTML estático:** `app.cardapioweb.com/pizzariasantana` (apenas `<meta name="description">`), `instadelivery.com.br/cupimnabrasa`, `pedido.anota.ai/loja/churrascaria-mao-de-vaca` e `churrascariamaodevaca.com.br` (neste último, os textos padrão foram lidos diretamente do bundle JS público servido pelo próprio site).
- **Flambeé Cariri (`flambee.com.br/a-casa/`, `/localizacao/`):** retornaram HTTP 403 no `urllib`/`curl` padrão; `/`, `/menu/` e `/contato/` retornaram HTTP 200.
- **Wikimedia Commons (HTML direto):** retornou HTTP 429; os metadados de licença e autoria foram verificados pela API pública oficial (`commons.wikimedia.org/w/api.php`), sem baixar imagens.
- **URLs redirecionadas com HTTP 404:** link da Unileão sobre Conselho Gestor do Sítio Fundão, link antigo de `sps.ce.gov.br` / `rotasceart.sps.ce.gov.br` e link de `fooba.com.br` sobre o Memorial Padre Cícero.

## 6. Revalidação final dos links

Na checagem automatizada de todos os **42 links únicos** presentes em `evidence`:
- Foram corrigidas duas URLs que tinham sido gravadas com slug incorreto (retornando HTTP 404):
  - `https://diocesedecrato.org/nossa-senhora-da-conceicao-faria-brito/` (confirmada HTTP 200).
  - `https://nocariritem.com.br/9875-2/` (URL final real do artigo lido via `fetch.py`; retorna HTTP 406 ao `curl` com User-Agent mínimo sem headers `Accept`).
- Um trecho de `evidence` em `Geossítio Riacho do Meio` tinha 16 palavras e foi ajustado para 14 palavras.
- **Validação final do JSON:** 0 erros de esquema, 0 duplicados, 34 registros (11 `rascunho_existente` + 23 `novo`), todos os campos obrigatórios presentes, `verified_at: null` em todos os itens, todos os campos preenchidos não isentos com item em `evidence` e todos os trechos com até 15 palavras.
