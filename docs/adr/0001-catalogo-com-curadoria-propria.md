# ADR 0001: Catálogo com curadoria própria

- **Situação**: aceita
- **Data**: 28/12/2026
- **Vale para**: épico [001, beta fechado](../../specs/001-beta-fechado/spec.md)

## Contexto

A ideia inicial era que restaurantes e outros lugares se cadastrassem e cuidassem do próprio perfil. Três fatos pesaram contra isso agora:

- Um catálogo que depende de autocadastro começa vazio, e sem visitantes o lugar não tem motivo para entrar.
- [Nenhum responsável por lugar foi ouvido](https://github.com/alan-mendes-ufca/cariri-cultural-web/wiki/Ideias-para-depois) na pesquisa. Já do lado de quem visita, a falta de informação aparece no survey e nas entrevistas.
- Perfil próprio exige outro papel, prova de vínculo com o lugar, moderação e suporte.

Ao ver a aplicação preenchida com lugares reais, o catálogo mostrou valor sem depender de nada disso.

## Decisão

No beta fechado, o Cariri Cultural é um **catálogo feito como tributo à região**. Quem mantém o projeto pesquisa os lugares, confere e publica. Os estabelecimentos não têm conta nem gerenciam perfil.

Um agente de IA pode ajudar na [pesquisa](../prompts/pesquisa-de-lugares.md), mas nada do que ele encontra é publicado sem conferência de uma pessoa. A agenda e os relatos continuam no épico.

Passar os perfis aos estabelecimentos é uma evolução possível. Nesse caso, o responsável **assume a página que já existe**, e o catálogo não é apagado para recomeçar.

## Alternativas consideradas

- **Autocadastro desde o início**: maior escopo, catálogo vazio e nenhuma evidência de que os responsáveis querem isso.
- **Catálogo no beta, apagado depois para dar lugar ao autocadastro**: joga fora a pesquisa e as páginas que as pessoas já usam.

## Consequências

- O escopo diminui: ficam só os papéis de testador e curador, que a especificação já previa.
- O catálogo cresce no ritmo da pesquisa e da conferência de quem o mantém. Esse é o principal risco.
- Manter os dados em dia também é tarefa da curadoria. A página avisa quando a verificação passa de 180 dias.
- Todo lugar segue as regras da [constituição](../../.specify/memory/constitution.md): fonte, data de verificação, dado ausente mostrado como ausente e foto com autor e licença.
- O modelo de dados não muda. Ligar um lugar a um responsável será um acréscimo.

## Quando rever

Ao fim do beta, ou antes, se a curadoria não der conta de manter o catálogo. Antes de especificar o acesso dos estabelecimentos, conversar com pelo menos três responsáveis por lugares.

## Em aberto

Nada. O acesso público, que estava em aberto, foi decidido no [ADR 0002](0002-consulta-publica-sem-conta.md).
