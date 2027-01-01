# Curadoria Cariri Cultural — 30/12/2026

**Pré-publicação | versão para revisão.** Dados incorporados ao PR #1 para revisão. Nenhum registro foi importado para banco nem publicado. Janeiro de 2027; data de convite ainda não definida. Horário local: America/Fortaleza.

## Resultado
- 20 lugares com identificação, endereço, resumo, fonte e data verificados em fontes públicas; 14 atualizações de rascunhos existentes e 6 novas sugestões. A verificação é documental, não presencial ou por telefone.
- 7 comida · 6 cultura · 3 fé · 4 natureza; cinco cidades. 10 lugares com fotos reais já referenciadas no PR (28 arquivos de fotos na PR; todas as referências da seleção existem na lista de arquivos modificados).
- 13 lugares com horário estruturado; 8 com preço categorizado; demais campos desconhecidos permanecem nulos. A ausência não é confirmação de gratuidade nem de fechamento.
- 6 eventos selecionados de 6 a 23 de janeiro, dentro da janela 30/12–27/01; quatro alternativas guardadas à parte (3 Réveillons, um show em 29/01).

## Importação sem publicar

- [Catálogo de lugares](../../../infra/data/places.json): a seleção de 20 registros revisados, incorporada a [infra/data/places.json](../../../infra/data/places.json); os oito rascunhos anteriores não selecionados permanecem intactos.
- O catálogo contém também os seis novos slugs. Use `npm run places:import` em um banco de desenvolvimento para importar os registros como rascunho. O importador ignora slugs existentes e não corrige os rascunhos já importados.
- [atualizacoes-lugares.json](atualizacoes-lugares.json): alterações verificadas para os 14 slugs existentes, com valores de referência e alterações propostas; confira os valores atuais antes de aplicar via curadoria. As fotos, identidade e campos não alterados foram preservados.
- [eventos.json](../../../infra/data/events.json): seis registros preparados no esquema de eventos, com endereço próprio e datas ISO com offset -03:00. O repositório não tem importador de eventos neste PR; crie como rascunho em `/curadoria/eventos/novo`, sem publicar. [eventos-reserva.json](eventos-reserva.json) são alternativas e não entram na meta principal.
- [pendencias.json](pendencias.json): oito rascunhos do arquivo original que ficaram fora da seleção e leads de eventos incompletos; não apague nem publique por engano.

## Decisões importantes

1. **Balneário do Caldas**: R$ 20/10 até 31/12, R$ 25/12,50 desde 01/01; atualize antes do beta. Arajara anuncia ingressos online de janeiro a partir de R$ 39,90 e abertura especial às sextas; valor sazonal.
2. **Memorial Padre Cícero**: reinaugurado em 24/03/2026. Dia 31/12 fecha ao meio-dia; 01/01 fechado. Os horários regulares de fontes municipais divergem; não marque como aberto agora até confirmar. A acessibilidade do prédio foi ampliada.
3. **Mirante do Caldas**: limite de bilheteria e de último embarque diferem do horário de fechamento. Tarifa da página antiga do IDM é só referência, não preço atual garantido.
4. **Horto, Sé, Basílica, Fundação Casa Grande e Sítio Fundão**: horários de visitação ou condições de acesso não estão plenamente confirmados. Não derive abertura de horários de missa, nem confunda teleférico com o Horto. No parque, verifique a autorização e visitação com a gestão antes de ir.
5. **Top Grill**: o site anuncia voucher do jantar, mas o item estava esgotado; não classificar custo atual como confirmado, não prometer voucher disponível. Casa do Doce, 567 e menus digitais agregam opções reais sem copiar fotos comerciais.
6. **Agenda**: a fonte de Barbalha é jornalística e reproduz a programação municipal, corroborada por outra publicação. As demais têm fonte de organizador, inscrição ou órgão público. Nenhum término foi estimado. Reconfirme preços, horários e vagas na semana dos convites.

## Catálogo para revisão

### +88 Gastrobar · Juazeiro do Norte

Bar e restaurante com pratos, petiscos, música ao vivo e jardim para encontros.
- **Endereço:** Av. Maria Ednir Bezerra Mendonça, 60A, José Geraldo da Cruz
- **Horário:** dom, ter, qua, qui 17:00–23:00; sex, sáb 17:00–01:00. Horário regular. Eventos e feriados podem alterar horário e exigir reserva.
- **Preço:** Pratos executivos no cardápio oficial: talharim com frango R$ 39, filé de peixe R$ 44, risoto de camarão R$ 54. Cardápio prevê taxa de serviço de 10% e couvert artístico por pessoa; consulte valor do couvert.
- **Contato:** (88) 3085-8858 · https://www.mais88gastrobar.com.br/
- **Foto:** Não informada
- **Fonte:** Site e cardápio oficiais — https://www.mais88gastrobar.com.br/ ; https://www.mais88gastrobar.com.br/_files/ugd/734d3f_d65ece957f174fe2adb0afae7f658d9c.pdf
- **Tipo de alteração:** Novo rascunho

### 567 Burger e Brocca Pizza Shop · Juazeiro do Norte

Hamburgueria de carnes defumadas e pizzas de longa fermentação, com opções vegetarianas.
- **Endereço:** Rua Dr. Mauro Sampaio, 700A, Lagoa Seca
- **Horário:** dom, seg, ter, qua, qui, sex, sáb 18:00–23:59. Atendimento por ordem de chegada, sem reserva. Confirme feriados.
- **Preço:** Cardápio oficial orienta confirmar os preços com a loja.
- **Contato:** WhatsApp +5588988279490 · https://www.567burger.com.br/lojas/juazeiro-do-norte.html
- **Foto:** Não informada
- **Fonte:** Página oficial da unidade — https://www.567burger.com.br/lojas/juazeiro-do-norte.html ; https://www.567burger.com.br/cardapio/juazeiro-do-norte.html
- **Tipo de alteração:** Novo rascunho

### Casa do Doce João Martins (Museu Orgânico) · Juazeiro do Norte

Casa tradicional de doces caseiros da região, reconhecida como museu orgânico de gastronomia.
- **Endereço:** Rua Santa Luzia, 545, Centro
- **Horário:** seg, ter, qua, qui, sex 08:00–17:30; sáb 08:00–14:00. Horários publicados pela Prefeitura, sujeitos a alterações. Preço dos doces não divulgado.
- **Preço:** Não informado
- **Contato:** https://juazeirodonorte.ce.gov.br/pontosturisticos.php?id=46
- **Foto:** Não informada
- **Fonte:** Prefeitura de Juazeiro do Norte — https://juazeirodonorte.ce.gov.br/pontosturisticos.php?id=46 (página intitulada Museu Casa do Doce Madeilton; descrição confirma Casa do Doce João Martins)
- **Tipo de alteração:** Novo rascunho

### Chef Hamburgueiro · Crato

Lanchonete com hambúrgueres artesanais, esfirras e pizzas, atendimento no local e entrega.
- **Endereço:** Av. Teodorico Teles, Centro (localização no mapa do cardápio oficial)
- **Horário:** dom, ter, qua, qui 18:00–00:00; sex, sáb 17:30–00:00. Fechado segunda-feira. Número da rua não consta no cardápio; o link de mapa mostra a localização.
- **Preço:** Hambúrgueres artesanais publicados entre R$ 12 e R$ 28; itens à parte e taxas de entrega não inclusos.
- **Contato:** https://chef-hamburgueiro.ola.click/
- **Foto:** Não informada
- **Fonte:** Cardápio digital do estabelecimento — https://chef-hamburgueiro.ola.click/info ; https://chef-hamburgueiro.ola.click/products
- **Tipo de alteração:** Novo rascunho

### Lima’s Burger · Barbalha

Hamburgueria com smash burgers e combos, que atende no local, por retirada e por entrega.
- **Endereço:** Av. José Bernardino, 148–198, Alto da Alegria
- **Horário:** dom, seg, qua, qui, sex, sáb 18:00–23:00. Fechado terça-feira; endereço conforme mapa do próprio cardápio.
- **Preço:** Combo solteiro publicado por R$ 28,90; sanduíches entre R$ 11,90 e R$ 28,90 nos exemplos do cardápio. Confirme valores.
- **Contato:** https://limasburguer.ola.click/
- **Foto:** Não informada
- **Fonte:** Cardápio digital do estabelecimento — https://limasburguer.ola.click/info ; https://limasburguer.ola.click/products
- **Tipo de alteração:** Novo rascunho

### Sirigado do Pedro · Juazeiro do Norte

Restaurante especializado em frutos do mar no bairro Lagoa Seca, em Juazeiro do Norte.
- **Endereço:** Rua Arnóbio Barcelar Caneca, 820, Lagoa Seca
- **Horário:** seg, ter, qua, qui, sex, sáb 11:00–23:00; dom 11:00–15:00
- **Preço:** Exemplos do cardápio: Salada do Pedro, para uma pessoa, R$ 62,90; salada de camarões R$ 65,90. Há pratos superiores a R$ 80 e opções compartilhadas. Valores podem variar.
- **Contato:** (88) 3571-2662 · WhatsApp +5588988432662 · https://sirigadodopedro.com.br/
- **Foto:** Não informada
- **Fonte:** Site e cardápio oficiais — https://sirigadodopedro.com.br/ ; https://sirigadodopedro.com.br/cardapio
- **Tipo de alteração:** Atualização

### Top Grill Cariri · Juazeiro do Norte

Churrascaria com rodízio de carnes, acompanhamentos e massas preparadas na hora.
- **Endereço:** Av. Leão Sampaio, 1590 - Lagoa Seca, CEP 63040-000
- **Horário:** Não confirmado. Horário habitual não confirmado em fonte direta. A página do voucher indica uso no jantar todos os dias, exceto datas especiais; confirme antes de ir.
- **Preço:** Voucher individual do jantar publicado por R$ 69,90 (preço de referência R$ 79,90), mas aparecia esgotado. Confirme preço vigente na casa; bebidas e sobremesas à parte.
- **Contato:** https://topgrillcariri.com/
- **Foto:** Não informada
- **Fonte:** Loja oficial — https://topgrillcariri.com/ ; rodízio — https://topgrillcariri.com/products/rodizio-para-duas-pessoas-copia ; endereço corroborado em https://www.locaisdobrasil.com.br/encontre/churrascarias/juazeiro-do-norte-ce/top-grill-cariri/67488a5f5ae9a9104b50861f
- **Tipo de alteração:** Atualização

### Centro Cultural Banco do Nordeste Cariri · Juazeiro do Norte

Centro cultural com exposições, espetáculos, oficinas e biblioteca, com programação gratuita.
- **Endereço:** Rua São Pedro, 337, Centro
- **Horário:** ter, qua, qui, sex, sáb 12:00–20:00
- **Preço:** Programação cultural gratuita; confira disponibilidade e regras de cada atividade.
- **Contato:** (88) 3587-7950 · https://bnb.gov.br/cultura/banco-do-nordeste-cultural-cariri
- **Foto:** Não informada
- **Fonte:** Banco do Nordeste — https://bnb.gov.br/cultura/banco-do-nordeste-cultural-cariri ; https://bnb.gov.br/banco-do-nordeste-cultural-cariri/contatos
- **Tipo de alteração:** Novo rascunho

### Centro Cultural do Cariri Sérvulo Esmeraldo · Crato

Centro cultural-parque com galerias, biblioteca, espaços de formação e áreas de lazer no Crato.
- **Endereço:** Av. Joaquim Pinheiro Bezerra de Menezes, nº 1, Gizélia Pinheiro (Batateiras)
- **Horário:** qui, sex 15:00–20:00; dom, sáb 08:00–20:00. Horário geral no site do equipamento. Galerias, biblioteca, teatro e planetário podem ter horários próprios ou exigir agendamento; confira a programação.
- **Preço:** O centro informa que suas programações são gratuitas; atividades específicas podem exigir agendamento ou ingresso solidário.
- **Contato:** https://centroculturaldocariri.cultura.ce.gov.br/
- **Foto:** Não informada
- **Fonte:** Instituto Mirante / Centro Cultural do Cariri — https://centroculturaldocariri.cultura.ce.gov.br/ ; https://centroculturaldocariri.cultura.ce.gov.br/centro-cultural-do-cariri-realiza-mostra-de-performance-integrada-a-exposicao-cariri-corpo-terra-e-cultura/
- **Tipo de alteração:** Atualização

### Centro de Cultura Popular Mestre Noza · Juazeiro do Norte

Ateliês e espaço de venda de artesanato tradicional produzido por mestres e artesãos do Cariri.
- **Endereço:** Rua São Luiz, 93, Centro
- **Horário:** seg, ter, qua, qui, sex 08:00–17:00. Seg–sex 8h–17h, sujeito a alterações. Compras de peças dependem de cada artesão.
- **Preço:** Não informado
- **Contato:** (88) 3511-3133 · https://www.mestrenoza.com.br/
- **Foto:** 2 arquivo(s) já no PR com metadados de crédito/licença
- **Fonte:** Prefeitura de Juazeiro do Norte — https://www.juazeirodonorte.ce.gov.br/pontosturisticos.php?id=19 ; site da Associação — https://www.mestrenoza.com.br/mestre-noza
- **Tipo de alteração:** Atualização

### Fundação Casa Grande – Memorial do Homem Kariri · Nova Olinda

Memorial de arqueologia e cultura Kariri, com formação cultural de crianças e jovens.
- **Endereço:** Avenida Jeremias Pereira, 444, Passeio Público Cultural Dra. Rosiane Limaverde, Centro
- **Horário:** Não confirmado. 9h–17h segundo cadastro institucional, sem especificar dias. Confirme com a fundação.
- **Preço:** Preço de visitação não informado no cadastro.
- **Contato:** (88) 3546-1333 · https://blogfundacaocasagrande.wordpress.com/
- **Foto:** 1 arquivo(s) já no PR com metadados de crédito/licença
- **Fonte:** Cadastro institucional Visite Museus/Ibram — https://visite.museus.gov.br/instituicoes/fundacao-casa-grande-memorial-do-homem-kariri/
- **Tipo de alteração:** Atualização

### Memorial Padre Cícero · Juazeiro do Norte

Memorial dedicado à memória do Padre Cícero, em Juazeiro do Norte.
- **Endereço:** Praça do Cinquentenário, s/n, Largo do Socorro, Centro
- **Horário:** Não confirmado. Reinaugurado em 24/03/2026. A notícia de 23/12 informa seg–sex 8h–12h e 13h–17h; o guia municipal informa diariamente 8h–12h e 13h–16h. Em 31/12 funciona até 12h e em 01/01/2027 fecha. Confirme horário regular por telefone.
- **Preço:** Não informado
- **Contato:** (88) 99821-1231 · https://www.juazeirodonorte.ce.gov.br/pontosturisticos.php?id=3
- **Foto:** 2 arquivo(s) já no PR com metadados de crédito/licença
- **Fonte:** Prefeitura — https://www.juazeirodonorte.ce.gov.br/pontosturisticos.php?id=3 ; reabertura — https://www.juazeirodonorte.ce.gov.br/informa.php?id=31985 ; comunicado de 23/12/2026 — https://www.juazeirodonorte.ce.gov.br/informa/33131/memorial-padre-c-cero-ter-funcionamento-reduzido-d
- **Tipo de alteração:** Atualização

### Museu de Paleontologia Plácido Cidade Nuvens · Santana do Cariri

Museu da URCA com fósseis da Bacia do Araripe, incluindo plantas e animais pré-históricos.
- **Endereço:** Rua Plácido Cidade Nuvens, 326, Centro
- **Horário:** ter, qua, qui, sex, sáb 09:00–16:00; dom 09:00–14:00. Ter–sáb 9h–16h; domingos e feriados 9h–14h, segundo o próprio museu. Confirme feriados e eventuais alterações.
- **Preço:** Tarifa atual não informada nas fontes institucionais consultadas.
- **Contato:** (88) 3545-1206 · https://museudepaleontologiaplacidocidadenuvens.urca.br/
- **Foto:** 4 arquivo(s) já no PR com metadados de crédito/licença
- **Fonte:** URCA — https://museudepaleontologiaplacidocidadenuvens.urca.br/contato/ ; cadastro Ibram — https://visite.museus.gov.br/instituicoes/museu-de-paleontologia-placido-cidade-nuvens/
- **Tipo de alteração:** Atualização

### Basílica Santuário Nossa Senhora das Dores · Juazeiro do Norte

Santuário da padroeira de Juazeiro do Norte e ponto de encontro das romarias.
- **Endereço:** Rua Padre Cícero, 147, Centro
- **Horário:** Não confirmado. Missas: seg–sáb 6h, 9h, 12h e 19h; dom 5h, 9h, 12h, 16h e 19h. Horários de visitação não divulgados; confira a programação especial de Natal e Ano-Novo.
- **Preço:** Não informado
- **Contato:** (88) 3572-3850 · WhatsApp +5588997320071 · https://maedasdoresjuazeiro.com/
- **Foto:** 2 arquivo(s) já no PR com metadados de crédito/licença
- **Fonte:** Basílica Santuário Mãe das Dores — https://maedasdoresjuazeiro.com/inicio ; Prefeitura — https://www.juazeirodonorte.ce.gov.br/pontosturisticos.php?id=11
- **Tipo de alteração:** Atualização

### Catedral Nossa Senhora da Penha (Sé do Crato) · Crato

Sé da Diocese do Crato, templo histórico dedicado a Nossa Senhora da Penha.
- **Endereço:** Praça da Sé, 624, Centro
- **Horário:** Não confirmado. Horário de visitação não divulgado. Consulte a paróquia para horários de celebrações e visitas.
- **Preço:** Não informado
- **Contato:** (88) 3521-0309 · https://diocesedecrato.org/se-catedral-nossa-senhora-da-penha/
- **Foto:** 3 arquivo(s) já no PR com metadados de crédito/licença
- **Fonte:** Diocese de Crato — https://diocesedecrato.org/se-catedral-nossa-senhora-da-penha/
- **Tipo de alteração:** Atualização

### Estátua do Padre Cícero (Colina do Horto) · Juazeiro do Norte

Monumento religioso na Colina do Horto, com mirante para o Vale do Cariri.
- **Endereço:** Colina do Horto, Rua do Horto, 2112
- **Horário:** Não confirmado. A Prefeitura informa visita diária 6h–19h; a administração salesiana indica 7h–12h e 14h–17h, com avisos antigos da pandemia. Confirme por telefone antes de ir; o teleférico tem horário próprio.
- **Preço:** Não informado
- **Contato:** (88) 3511-6006 · https://hortodopadrecicero.net.br/
- **Foto:** 4 arquivo(s) já no PR com metadados de crédito/licença
- **Fonte:** Geopark Araripe (URCA) — https://geoparkararipe.urca.br/?page_id=1702 ; administração salesiana — https://hortodopadrecicero.net.br/contato/ ; Prefeitura — https://www.juazeirodonorte.ce.gov.br/pontosturisticos.php?id=1
- **Tipo de alteração:** Atualização

### Arajara Park · Barbalha

Parque aquático na encosta da Chapada do Araripe, com piscinas, toboáguas e atividades de lazer.
- **Endereço:** Sítios Farias e Santo Antônio, s/n, Distrito de Arajara
- **Horário:** dom, sáb 09:00–17:00. Horário regular sábados, domingos e feriados nacionais, 9h–17h. Em janeiro há abertura excepcional nas sextas; confira calendário oficial antes da visita.
- **Preço:** Janeiro de 2027: ingressos comprados online a partir de R$ 39,90, sujeitos a data e antecedência. Sextas de janeiro: criança até 11 anos grátis acompanhada de responsável pagante. Consulte o calendário e condições.
- **Contato:** (88) 3532-3232 · https://www.arajarapark.com.br/
- **Foto:** 2 arquivo(s) já no PR com metadados de crédito/licença
- **Fonte:** Site oficial Arajara Park — https://www.arajarapark.com.br/
- **Tipo de alteração:** Atualização

### Balneário do Caldas · Barbalha

Balneário com águas minerais, piscinas e áreas verdes ao pé da Chapada do Araripe.
- **Endereço:** Estância Mineral do Caldas, 80, Distrito do Caldas
- **Horário:** dom, seg, ter, qua, qui, sex, sáb 08:00–17:00. Diariamente das 8h às 17h. Alterações de feriados são comunicadas no site.
- **Preço:** Até 31/12/2026: inteira R$ 20, meia R$ 10. A partir de 01/01/2027: inteira R$ 25, meia R$ 12,50. Crianças até 7 anos acompanhadas e aniversariante do dia entram gratuitamente. Consulte critérios e comprovantes de meia/gratuidade no site.
- **Contato:** WhatsApp +5588981733502 · https://balneariodocaldas.com.br/
- **Foto:** 4 arquivo(s) já no PR com metadados de crédito/licença
- **Fonte:** Site oficial Balneário Termas do Caldas — https://balneariodocaldas.com.br/
- **Tipo de alteração:** Atualização

### Complexo Mirante do Caldas (teleférico) · Barbalha

Complexo de turismo ambiental com teleférico, borboletário e centro de interpretação na Chapada do Araripe.
- **Endereço:** Rua Daniel Cordeiro das Neves, s/n
- **Horário:** qua, qui, sex 09:30–17:30; dom, sáb 10:00–18:00. Teleférico: qua–sex, bilheteria até 16h e último embarque 16h30; sáb–dom e feriados, bilheteria até 17h e último embarque 17h20. Segunda e terça fechados, inclusive feriados. Confirme horários especiais com o operador.
- **Preço:** Tabela anterior do IDM indicava inteira R$ 20 e meia R$ 10. Valor vigente não confirmado; consultar administração antes da visita.
- **Contato:** WhatsApp +5588981522609 · https://www.idm.org.br/equipamentos/complexo-ambiental-mirante-do-caldas/
- **Foto:** Não informada
- **Fonte:** Instituto Dragão do Mar — https://www.idm.org.br/equipamentos/complexo-ambiental-mirante-do-caldas/ ; página institucional anterior (tarifa de referência) — https://sites.google.com/idm.org.br/instituto-drago-do-mar/servicos/CAMC
- **Tipo de alteração:** Atualização

### Parque Estadual Sítio Fundão · Crato

Unidade de conservação no Crato com mata, trilhas e patrimônio histórico.
- **Endereço:** Sítio Fundão, bairro Seminário, Crato (ponto de apoio na R. Jeferson da Franca Alencar, s/n, segundo a SEMA)
- **Horário:** Não confirmado. A SEMA informa atividades recreativas e educativas; página do Geopark menciona autorização prévia. Horário e condições atuais de acesso precisam de confirmação com a gestão. Não ir sem conferir.
- **Preço:** Não informado
- **Contato:** https://www.sema.ce.gov.br/gestao-de-ucs/unidades-de-conservacao-de-protecao-integral/parques/parque-estadual-sitio-fundao_/
- **Foto:** 4 arquivo(s) já no PR com metadados de crédito/licença
- **Fonte:** SEMA Ceará — https://www.sema.ce.gov.br/gestao-de-ucs/unidades-de-conservacao-de-protecao-integral/parques/parque-estadual-sitio-fundao_/ ; Governo do Ceará (31/10/2025) — https://www.ce.gov.br/2025/10/31/parque-estadual-sitio-fundao-recebe-rede-de-abastecimento-de-agua/ ; Geopark — https://geoparkararipe.urca.br/?page_id=1686
- **Tipo de alteração:** Atualização

## Agenda recomendada (6)

- **06/01 às 17:00 — Cortejo do Dia de Reis**, Barbalha. Centro Histórico de Barbalha. Preço não divulgado. [Fonte/inscrição](https://cultura.fooba.com.br/agenda/cortejo-do-dia-de-reis-no-centro-historico-de-barbalha/).
- **06/01 às 18:00 — Ciclo de Reis — Apresentações de Lapinhas**, Juazeiro do Norte. Praça Padre Cícero, Rua São Pedro, s/n, Centro. A programação oficial não informa preço. [Fonte/inscrição](https://www.juazeirodonorte.ce.gov.br/informa/33129/apresenta-es-do-ciclo-de-reis-na-pra-a-padre-c-cer).
- **10/01 às 06:00 — III Corrida do Projeto Águia**, Juazeiro do Norte. Parque Ecológico das Timbaúbas, Av. Padre Nestor Sampaio, 2, Lagoa Seca. Segundo lote R$ 85; desconto de 50% para pessoas com 60 anos ou mais. Confira inscrições e disponibilidade. [Fonte/inscrição](https://cronoscariri.com.br/event/iii-corrida-do-projeto-aguia).
- **16/01 às 09:00 — 3ª Imersão Mulher de Poder**, Juazeiro do Norte. Condomínio Central Park Residencial, Rua Professora Maria Nilde Couto Bem, 130, Triângulo. A partir de R$ 197, segundo listagem Sympla. Confira lotes e disponibilidade. [Fonte/inscrição](https://www.sympla.com.br/evento/mulher-de-poder-2027-juazeiro-do-norte-ce/3689233).
- **17/01 às 06:00 — II Corrida de Aniversário da Space A Fit**, Crato. Calçadão em frente à Academia Space A Fit, Rua Inácio Ferreira Leite, 242B, Ponta da Serra. Segundo lote R$ 80 para o público geral; categoria PcD R$ 40 e desconto de 50% para 60+. Confira taxas e disponibilidade. [Fonte/inscrição](https://cronoscariri.com.br/event/ii-corrida-de-aniversario-da-space-a-fit).
- **23/01 às 18:00 — JDO Night Run**, Juazeiro do Norte. Estacionamento do Estádio Romeirão, Rua Farias Brito, 325, Romeirão. Lote consultado R$ 147 com taxas; valores por lote variam. Confira disponibilidade. [Fonte/inscrição](https://cronoscariri.com.br/event/jdo-night-run).

## Antes de publicar
- Reconfirme especialmente as lacunas de horário/preço, feriados e a agenda na semana do convite. O filtro 'Aberto agora' não deve assumir horários ausentes. Não preencher endereço numérico, coordenada, acessibilidade ou fotos sem comprovação.
- A meta de 20 registros com mínimo de publicação e 10 com foto está preparada documentalmente; ainda não foi realizada a etapa de publicação nem a conferência humana presencial. Para verificar a hipótese principal do beta, priorize os campos ausentes antes da publicação.
- Para fotos de terceiros, manter exatamente créditos/licenças/source_url originais; não reutilizar fotos do Instagram sem permissão.
- Os eventos de reserva incluem uma data fora da janela inicial (29/01), e os Réveillons expiram antes de janeiro. As inscrições do treino 57 Anos não são abertas.

