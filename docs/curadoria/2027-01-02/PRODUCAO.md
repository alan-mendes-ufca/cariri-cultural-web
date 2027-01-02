# Como anexar as fotos em produção

O formulário de curadoria não faz upload. "Adicionar foto" só acrescenta um registro vazio, e o curador digita o caminho de um arquivo que já esteja em `public/photos/` no site publicado.

1. Aplicar `fotos-lugares.patch` sobre a `main` em `8833ba3`, revisar e abrir o PR. Não fazer push daqui.
2. Depois do merge, esperar o deploy da Vercel e conferir que cada arquivo abre, por exemplo `https://cariri-cultural-web.vercel.app/photos/museu-historico-do-crato-j-de-figueiredo-filho-01.webp`.
3. Entrar como curador e abrir `/curadoria/lugares/{slug}`.
4. Em Fotos, clicar em **Adicionar foto** e preencher os campos abaixo. A primeira foto é a capa.
5. Salvar. O formulário envia PATCH para `/api/v1/places/{slug}`, que grava o campo `photos` no banco.

Não rodar `places:import` para isso: slugs existentes são ignorados.

## Campos para colar

### museu-historico-do-crato-j-de-figueiredo-filho
- Caminho: `/photos/museu-historico-do-crato-j-de-figueiredo-filho-01.webp`
- Descrição: Fachada do Museu Histórico do Crato, com árvores de tronco pintado de branco à frente
- Autor: Allan Patrick (convertida para WebP; redimensionada quando necessário)
- Licença: CC BY-SA 2.0
- Fonte: https://commons.wikimedia.org/wiki/File:Museu_Hist%C3%B3rico_do_Crato.jpg

### teatro-marquise-branca-escola-municipal-de-artes
- Caminho: `/photos/teatro-marquise-branca-escola-municipal-de-artes-01.webp`
- Descrição: Fachada do Teatro Municipal Marquise Branca, em Juazeiro do Norte
- Autor: Nadim Maluf (MTur Destinos) (convertida para WebP; redimensionada quando necessário)
- Licença: Public domain
- Fonte: https://commons.wikimedia.org/wiki/File:NadimMaluf_TeatroMarquiseBranca_JuazeiroDoNorte_CE_(40935768232).jpg

### geossitio-ponte-de-pedra
- Caminho: `/photos/geossitio-ponte-de-pedra-01.webp`
- Descrição: Ponte de pedra natural entre a vegetação, no Geossítio Ponte de Pedra, em Nova Olinda
- Autor: MATHIAS, M H (convertida para WebP; redimensionada quando necessário)
- Licença: CC BY 2.0
- Fonte: https://commons.wikimedia.org/wiki/File:Ponte_de_Pedra_-_Nova_Olinda,_Cariri_(14338117611).jpg

### igreja-matriz-de-sao-jose
- Caminho: `/photos/igreja-matriz-de-sao-jose-01.webp`
- Descrição: Igreja Matriz de São José, em Missão Velha, vista da praça com a escadaria
- Autor: Otávio Nogueira (convertida para WebP; redimensionada quando necessário)
- Licença: CC BY 2.0
- Fonte: https://commons.wikimedia.org/wiki/File:Miss%C3%A3o_Velha.jpg

### igreja-matriz-de-santo-antonio
Foto 1 (capa):
- Caminho: `/photos/igreja-matriz-de-santo-antonio-01.webp`
- Descrição: Fachada da Igreja Matriz de Santo Antônio, em Barbalha, com duas torres
- Autor: Josampaio (convertida para WebP; redimensionada quando necessário)
- Licença: CC BY-SA 3.0
- Fonte: https://commons.wikimedia.org/wiki/File:Igreja_Matriz_de_Barbalha.JPG

Foto 2:
- Caminho: `/photos/igreja-matriz-de-santo-antonio-02.webp`
- Descrição: Vista lateral da Igreja Matriz de Santo Antônio, em Barbalha
- Autor: Lourenço Torres (convertida para WebP; redimensionada quando necessário)
- Licença: Public domain
- Fonte: https://commons.wikimedia.org/wiki/File:BarbalhaIgrejaMatriz.JPG

## Imagens de terceiros (reprodução)

Estas 23 fotos não estão na main. O patch `fotos-terceiros.patch` foi feito para ser aplicado **depois** do patch das 6 fotos livres, porque ele altera `docs/curadoria/2027-01-02/CREDITOS.md` e `fotos-candidatas.json`, que o primeiro patch cria. Aplicado direto na main 8833ba3, ele não entra.

Depois do merge e do deploy, o curador anexa cada foto do mesmo jeito: **Adicionar foto**, digitar o caminho e os campos abaixo, salvar.

### museu-de-artes-do-crato-vicente-leite
- Caminho: `/photos/museu-de-artes-do-crato-vicente-leite-01.webp`
- Descrição: Sala de exposição do Museu de Artes do Crato Vicente Leite, com paredes amarelas e quadros
- Autor: Foto: Cadastro Nacional de Museus (Ibram) — https://cadastro.museus.gov.br/museus/museu-de-artes-vicente-leite/ (acessado em 02/01/2027)
- Licença: Reprodução, todos os direitos reservados ao autor
- Fonte: https://cadastro.museus.gov.br/museus/museu-de-artes-vicente-leite/

### geossitio-riacho-do-meio
- Caminho: `/photos/geossitio-riacho-do-meio-01.webp`
- Descrição: Queda d’água e piscina natural de pedra no Geossítio Riacho do Meio, em Barbalha
- Autor: Foto: site do Geopark Araripe/URCA — https://geoparkararipe.urca.br/?page_id=1747 (acessado em 02/01/2027)
- Licença: Reprodução, todos os direitos reservados ao autor
- Fonte: https://geoparkararipe.urca.br/?page_id=1747

### geossitio-pedra-cariri
- Caminho: `/photos/geossitio-pedra-cariri-01.webp`
- Descrição: Laje de calcário laminado com fóssil, no Geossítio Pedra Cariri, em Nova Olinda
- Autor: Foto: site do Geopark Araripe/URCA — https://geoparkararipe.urca.br/?page_id=1727 (acessado em 02/01/2027)
- Licença: Reprodução, todos os direitos reservados ao autor
- Fonte: https://geoparkararipe.urca.br/?page_id=1727

### geossitio-pontal-da-santa-cruz
- Caminho: `/photos/geossitio-pontal-da-santa-cruz-01.webp`
- Descrição: Vista aérea do mirante e da estrada no Geossítio Pontal da Santa Cruz, em Santana do Cariri
- Autor: Foto: site do Geopark Araripe/URCA — https://geoparkararipe.urca.br/?page_id=1734 (acessado em 02/01/2027)
- Licença: Reprodução, todos os direitos reservados ao autor
- Fonte: https://geoparkararipe.urca.br/?page_id=1734

### geossitio-floresta-petrificada-do-cariri
- Caminho: `/photos/geossitio-floresta-petrificada-do-cariri-01.webp`
- Descrição: Troncos fósseis expostos no Geossítio Floresta Petrificada do Cariri, em Missão Velha
- Autor: Foto: site do Geopark Araripe/URCA — https://geoparkararipe.urca.br/?page_id=1714 (acessado em 02/01/2027)
- Licença: Reprodução, todos os direitos reservados ao autor
- Fonte: https://geoparkararipe.urca.br/?page_id=1714

### igreja-matriz-de-sao-pedro
- Caminho: `/photos/igreja-matriz-de-sao-pedro-01.webp`
- Descrição: Fachada da Igreja Matriz de São Pedro, em Caririaçu
- Autor: Foto: site da Diocese de Crato — https://diocesedecrato.org/paroquia-sao-pedro-caririacu/ (acessado em 02/01/2027)
- Licença: Reprodução, todos os direitos reservados ao autor
- Fonte: https://diocesedecrato.org/paroquia-sao-pedro-caririacu/

### igreja-matriz-de-nossa-senhora-da-conceicao
- Caminho: `/photos/igreja-matriz-de-nossa-senhora-da-conceicao-01.webp`
- Descrição: Fachada da Igreja Matriz de Nossa Senhora da Conceição, em Farias Brito
- Autor: Foto: site da Diocese de Crato — https://diocesedecrato.org/nossa-senhora-da-conceicao-faria-brito/ (acessado em 02/01/2027)
- Licença: Reprodução, todos os direitos reservados ao autor
- Fonte: https://diocesedecrato.org/nossa-senhora-da-conceicao-faria-brito/

### atelie-do-mestre-espedito-seleiro
- Caminho: `/photos/atelie-do-mestre-espedito-seleiro-01.webp`
- Descrição: Peças de couro trabalhadas expostas no Ateliê do Mestre Espedito Seleiro
- Autor: Foto: Rotas CeART, Governo do Ceará — https://rotasceart.sps.ce.gov.br/espedito-veloso-de-carvalho/ (acessado em 02/01/2027)
- Licença: Reprodução, todos os direitos reservados ao autor
- Fonte: https://rotasceart.sps.ce.gov.br/espedito-veloso-de-carvalho/

### oficina-griffe-do-vaqueiro-andre-rocha-cardoso
- Caminho: `/photos/oficina-griffe-do-vaqueiro-andre-rocha-cardoso-01.webp`
- Descrição: Chapéus e peças de couro na oficina Griffe do Vaqueiro
- Autor: Foto: Rotas CeART, Governo do Ceará — https://rotasceart.sps.ce.gov.br/andre-rocha-cardoso/ (acessado em 02/01/2027)
- Licença: Reprodução, todos os direitos reservados ao autor
- Fonte: https://rotasceart.sps.ce.gov.br/andre-rocha-cardoso/

### grupo-de-rendeiras-de-bilro-de-santana-do-cariri
- Caminho: `/photos/grupo-de-rendeiras-de-bilro-de-santana-do-cariri-01.webp`
- Descrição: Rendeira do grupo de Santana do Cariri trabalhando na almofada de bilro
- Autor: Foto: Rotas CeART, Governo do Ceará — https://rotasceart.sps.ce.gov.br/maria-luiza-lacerda-homem/ (acessado em 02/01/2027)
- Licença: Reprodução, todos os direitos reservados ao autor
- Fonte: https://rotasceart.sps.ce.gov.br/maria-luiza-lacerda-homem/

### museu-do-ciclo-do-couro
- Caminho: `/photos/museu-do-ciclo-do-couro-01.webp`
- Descrição: Máquina de costura e peças de couro no Museu do Ciclo do Couro, em Nova Olinda
- Autor: Foto: site do Sesc Ceará — https://www.fecomercio-ce.com.br/sescce/museus-organicos/museu-do-ciclo-do-couro/ (acessado em 02/01/2027)
- Licença: Reprodução, todos os direitos reservados ao autor
- Fonte: https://www.fecomercio-ce.com.br/sescce/museus-organicos/museu-do-ciclo-do-couro/

### museu-casa-oficina-de-d-dinha
- Caminho: `/photos/museu-casa-oficina-de-d-dinha-01.webp`
- Descrição: Fachada verde e amarela do Museu Casa Oficina de D. Dinha, em Nova Olinda
- Autor: Foto: site do Sesc Ceará — https://www.fecomercio-ce.com.br/sescce/museus-organicos/museu-casa-oficina-de-d-dinha/ (acessado em 02/01/2027)
- Licença: Reprodução, todos os direitos reservados ao autor
- Fonte: https://www.fecomercio-ce.com.br/sescce/museus-organicos/museu-casa-oficina-de-d-dinha/

### museu-fabrica-mosaico-de-mestre-jaime
- Caminho: `/photos/museu-fabrica-mosaico-de-mestre-jaime-01.webp`
- Descrição: Corredor amarelo com mosaicos no Museu Fábrica Mosaico de Mestre Jaime, em Barbalha
- Autor: Foto: site do Sesc Ceará — https://www.fecomercio-ce.com.br/sescce/museus-organicos/museu-fabrica-mosaico-de-mestre-jaime/ (acessado em 02/01/2027)
- Licença: Reprodução, todos os direitos reservados ao autor
- Fonte: https://www.fecomercio-ce.com.br/sescce/museus-organicos/museu-fabrica-mosaico-de-mestre-jaime/

### museu-casa-do-soldadinho-do-araripe
- Caminho: `/photos/museu-casa-do-soldadinho-do-araripe-01.webp`
- Descrição: Fachada do Museu Casa do Soldadinho do Araripe, em Crato, com visitantes na varanda
- Autor: Foto: site do Sesc Ceará — https://www.fecomercio-ce.com.br/sescce/museus-organicos/museu-casa-do-soldadinho-do-araripe/ (acessado em 02/01/2027)
- Licença: Reprodução, todos os direitos reservados ao autor
- Fonte: https://www.fecomercio-ce.com.br/sescce/museus-organicos/museu-casa-do-soldadinho-do-araripe/

### museu-da-fotografia-casa-de-telma-saraiva
- Caminho: `/photos/museu-da-fotografia-casa-de-telma-saraiva-01.webp`
- Descrição: Interior do Museu da Fotografia Casa de Telma Saraiva, com fotografias na parede
- Autor: Foto: site do Sesc Ceará — https://www.fecomercio-ce.com.br/sescce/museus-organicos/museu-da-fotografia-casa-de-telma-saraiva/ (acessado em 02/01/2027)
- Licença: Reprodução, todos os direitos reservados ao autor
- Fonte: https://www.fecomercio-ce.com.br/sescce/museus-organicos/museu-da-fotografia-casa-de-telma-saraiva/

### museu-casa-do-mestre-aldenir
- Caminho: `/photos/museu-casa-do-mestre-aldenir-01.webp`
- Descrição: Grupo de reisado com fotos na parede, ligado ao Museu Casa do Mestre Aldenir
- Autor: Foto: site do Sesc Ceará — https://www.fecomercio-ce.com.br/sescce/museus-organicos/museu-casa-do-mestre-aldenir/ (acessado em 02/01/2027)
- Licença: Reprodução, todos os direitos reservados ao autor
- Fonte: https://www.fecomercio-ce.com.br/sescce/museus-organicos/museu-casa-do-mestre-aldenir/

### museu-casa-da-mestra-zulene-galdino
- Caminho: `/photos/museu-casa-da-mestra-zulene-galdino-01.webp`
- Descrição: Mestra Zulene Galdino em traje de reisado diante de um muro de pedra
- Autor: Foto: site do Sesc Ceará — https://www.fecomercio-ce.com.br/sescce/museus-organicos/museu-casa-da-mestra-zulene-galdino/ (acessado em 02/01/2027)
- Licença: Reprodução, todos os direitos reservados ao autor
- Fonte: https://www.fecomercio-ce.com.br/sescce/museus-organicos/museu-casa-da-mestra-zulene-galdino/

### museu-oficina-de-corrinha-mao-na-massa
- Caminho: `/photos/museu-oficina-de-corrinha-mao-na-massa-01.webp`
- Descrição: Oficina de cerâmica do Museu Oficina de Corrinha Mão na Massa
- Autor: Foto: site do Sesc Ceará — https://www.fecomercio-ce.com.br/sescce/museus-organicos/museu-oficina-de-corrinha-mao-na-massa/ (acessado em 02/01/2027)
- Licença: Reprodução, todos os direitos reservados ao autor
- Fonte: https://www.fecomercio-ce.com.br/sescce/museus-organicos/museu-oficina-de-corrinha-mao-na-massa/

### museu-oficina-antonio-linard
- Caminho: `/photos/museu-oficina-antonio-linard-01.webp`
- Descrição: Artesão trabalhando fibras na oficina do Museu Oficina Antônio Linard, em Missão Velha
- Autor: Foto: site do Sesc Ceará — https://www.fecomercio-ce.com.br/sescce/museus-organicos/museu-oficina-antonio-linard/ (acessado em 02/01/2027)
- Licença: Reprodução, todos os direitos reservados ao autor
- Fonte: https://www.fecomercio-ce.com.br/sescce/museus-organicos/museu-oficina-antonio-linard/

### museu-escola-de-agrofloresta-do-mestre-ze-artur
- Caminho: `/photos/museu-escola-de-agrofloresta-do-mestre-ze-artur-01.webp`
- Descrição: Espaço interno do Museu Escola de Agrofloresta do Mestre Zé Artur, com visitantes
- Autor: Foto: site do Sesc Ceará — https://www.fecomercio-ce.com.br/sescce/museus-organicos/museu-escola-de-agrofloresta-do-mestre-ze-artur/ (acessado em 02/01/2027)
- Licença: Reprodução, todos os direitos reservados ao autor
- Fonte: https://www.fecomercio-ce.com.br/sescce/museus-organicos/museu-escola-de-agrofloresta-do-mestre-ze-artur/

### museu-organico-lavida-agricultura-familiar-da-chapada-do-araripe
- Caminho: `/photos/museu-organico-lavida-agricultura-familiar-da-chapada-do-araripe-01.webp`
- Descrição: Placa do Museu Orgânico Lavida em meio à vegetação, na Chapada do Araripe
- Autor: Foto: site do Sesc Ceará — https://www.fecomercio-ce.com.br/sescce/museus-organicos/museu-organico-lavida/ (acessado em 02/01/2027)
- Licença: Reprodução, todos os direitos reservados ao autor
- Fonte: https://www.fecomercio-ce.com.br/sescce/museus-organicos/museu-organico-lavida/

### flambee-cariri
- Caminho: `/photos/flambee-cariri-01.webp`
- Descrição: Salão principal do Flambeé Cariri, com mesas e iluminação
- Autor: Foto: site oficial do Flambeé Cariri — https://flambee.com.br/ (acessado em 02/01/2027)
- Licença: Reprodução, todos os direitos reservados ao autor
- Fonte: https://flambee.com.br/

### budega-cariri
- Caminho: `/photos/budega-cariri-01.webp`
- Descrição: Interior da Budega Cariri, com iluminação quente ao fundo
- Autor: Foto: Instagram @budegacaririoficial — https://www.instagram.com/budegacaririoficial/p/De9pRagJ1sl/ (publicado em 26/10/2026, acessado em 02/01/2027)
- Licença: Reprodução, todos os direitos reservados ao autor
- Fonte: https://www.instagram.com/budegacaririoficial/p/De9pRagJ1sl/

## Ainda sem arquivo

Precisam de download pelo navegador ou de outra fonte:
- caktus-restaurante: @caktusjuazeiro. https://www.instagram.com/p/C9x49GlKteW/ (prato; procurar fachada ou salão)
- churrascaria-mao-de-vaca: @churrascariamaodevaca_. perfil oficial; posts indexados encontrados eram de outra churrascaria
- restaurante-central-da-picanha: @centralpicanha. perfil oficial; posts indexados encontrados eram da Central da Picanha de Recife
- point-do-papai: @point_do_papai. perfil oficial; nenhum post específico confirmado
- restaurante-coisas-do-sertao: @sertaocoisas. perfil oficial; nenhum post específico confirmado
- pizzaria-santana: não confirmado. o site oficial só tem fotos de comida e logo
- museu-casa-de-antonio-jeremias-pereira: não confirmado. a página do Sesc só trouxe fotos antigas de casarões e retratos, sem confirmação de que sejam esta casa
- museu-nosso-quixara: não confirmado.
- museu-de-ciencias-naturais-e-de-historia-barra-do-jardim: não confirmado.
- centro-cultural-dr-raimundo-de-oliveira-borges: não confirmado.
- geossitio-parque-dos-pterossauros: não confirmado. a página do Geopark não trouxe foto
- museu-jose-nogueira-de-melo: não confirmado.
- centro-cultural-maria-marieta-pereira-gomes: não confirmado.
