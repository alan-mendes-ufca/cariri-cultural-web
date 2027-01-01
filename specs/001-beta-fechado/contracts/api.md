# Contrato: API

Base `/api/v1`. Toda rota segue a ordem do clone-tabnews: `createRouter()` → `injectAnonymousOrUser` → `canRequest("feature")` → função da rota → `controller.errorHandlers`.

- Listas são arrays, sem envelope. Datas saem em ISO 8601, em UTC.
- Nenhum objeto sai sem passar por `authorization.filterOutput`.
- Todo erro tem `name`, `message`, `action` e `status_code`. `message` e `action` são escritos para a pessoa ler.

| Código | Quando |
| :--- | :--- |
| 400 | Dado inválido ou faltando |
| 401 | Sessão ausente ou vencida; o cookie é apagado |
| 403 | Sem a feature necessária |
| 404 | Não existe, ou a pessoa não pode saber que existe |
| 405 | Método não aceito pela rota |
| 429 | Mais de 10 tentativas de login do mesmo IP em 15 minutos |
| 500 | Falha inesperada, sem detalhe técnico na resposta |

## Features

| Papel | Features |
| :--- | :--- |
| Anônimo | `create:session`, `read:place`, `read:event` |
| Testador | `create:session`, `read:session`, `read:user`, `update:user`, `read:place`, `read:event`, `create:report` |
| Curador | As do testador, mais: `create:place`, `update:place`, `read:place:unpublished`, `create:event`, `update:event`, `read:event:unpublished`, `read:report`, `update:report`, `update:user:others`, `create:migration`, `read:migration`, `read:status:all` |

Os três conjuntos são constantes em `models/features.js`. `infra/scripts/create-curator.js <email> <usuário>` cria a conta de quem administra, ou redefine a senha dela.

`create:invitation`, `read:invitation`, `read:invitation:all` e `create:user` não pertencem a nenhum papel: os convites estão [desligados](../../../docs/adr/0002-consulta-publica-sem-conta.md).

## Rotas

| Rota | Método | Feature | O que faz |
| :--- | :--- | :--- | :--- |
| `/status` | GET | — | Igual à referência |
| `/migrations` | GET, POST | `read:migration`, `create:migration` | Igual à referência |
| `/sessions` | POST | `create:session` | Entra com `email` e `password` |
| `/sessions` | DELETE | — | Sai; exige sessão |
| `/user` | GET | `read:session` | Usuário atual; renova a sessão |
| `/users` | POST | `create:user` | Aceita um convite e cria a conta |
| `/users/[username]` | GET, PATCH | `read:user`, `update:user` | GET exige conta; PATCH só na própria, salvo `update:user:others` |
| `/invitations` | POST, GET | `create:invitation`, `read:invitation:all` | Cria e lista convites |
| `/invitations/[id]` | GET | `read:invitation` | Diz se o convite ainda vale |
| `/places` | GET, POST | `read:place`, `create:place` | Busca; cria rascunho |
| `/places/[slug]` | GET, PATCH | `read:place`, `update:place` | Consulta; edita e publica |
| `/events` | GET, POST | `read:event`, `create:event` | Agenda; cria rascunho |
| `/events/[slug]` | GET, PATCH | `read:event`, `update:event` | Consulta; edita e publica |
| `/reports` | GET, POST | `read:report`, `create:report` | Lista abertos; cria |
| `/reports/[id]` | PATCH | `update:report` | Marca como resolvido |

Não há `DELETE` de lugar nem de evento: despublicar resolve. Excluir uma conta é feito direto no banco ([como](../data-model.md#excluir-uma-conta)).

## Comportamento

### Convite e conta

`/users/[username]` responde, no GET e no PATCH, `{ id, username, features, created_at, updated_at }`. `GET /user` e `POST /users` respondem o mesmo, mais `email`, porque a conta é da própria pessoa.

`PATCH /users/[username]` aceita `username`, `email` e `password`. Um curador com `update:user:others` usa a mesma rota para definir uma senha provisória.

`POST /invitations` recebe `{ note }`, opcional, e devolve `{ id, url, expires_at }`, com status 201. A `url` é absoluta (`https://<endereço>/convite/<id>`): a curadoria copia e envia.

`GET /invitations` devolve todos os convites, do mais novo para o mais antigo, cada um com `{ id, note, url, created_at, expires_at, used_at, used_by }`. `used_by` é o `username` de quem usou, ou `null`. `used_at` preenchido significa usado, mesmo sem `used_by` (conta excluída).

`GET /invitations/[id]` devolve só `{ id, expires_at }`. Convite usado, vencido ou inexistente responde 404 com a mesma mensagem, para não revelar qual é o caso.

`POST /users` recebe `{ invitation_id, username, email, password }`:

1. valida os campos;
2. confere o convite: se não vale mais, responde o mesmo 404 de `GET /invitations/[id]`;
3. confere a unicidade de usuário e e-mail, só depois do convite, para que ninguém de fora descubra quem tem conta;
4. gasta o convite e cria o usuário com as features de testador, em [uma só instrução](../data-model.md#aceitar-um-convite);
5. abre a sessão e devolve o cookie, com status 201.

Se o usuário ou o e-mail já existir, responde 400 e **o convite continua válido**.

### Lugares

`GET /places` aceita:

| Parâmetro | Valor | Regra |
| :--- | :--- | :--- |
| `q` | até 60 caracteres | Todas as palavras precisam aparecer |
| `city`, `category` | um valor da lista | Valor fora da lista: 400 |
| `max_price` | `0` a `3` | Traz até essa faixa. Lugar sem preço **não** entra |
| `open_now` | `true` | Só `status` igual a `open` |
| `unpublished` | `true` | Exige `read:place:unpublished`; traz só rascunhos |

Cada item traz `slug`, `name`, `category`, `city`, `summary`, `price_level`, `open_status` e `photo` (a capa ou `null`). Nenhum resultado é `200` com `[]`.

Para quem tem `read:place:unpublished`, cada item traz também `published_at`, `verified_at`, `missing_fields`, `missing_required_fields` e `is_outdated`, que alimentam a lista da curadoria.

`GET /places/[slug]` traz os campos de [`places`](../data-model.md#places), exceto `updated_by`, mais `open_status`, `missing_fields`, `is_outdated` e `upcoming_events`. Rascunho responde 404 a quem não tem `read:place:unpublished`.

`GET /places/[slug]/preview` e `GET /events/[slug]/preview` devolvem um PNG de 1200 × 630 com a foto de capa e a faixa da marca, para a prévia do link. Rascunho e conteúdo sem foto respondem 404.

`POST` e `PATCH` recebem os mesmos campos, todos opcionais no `PATCH`. Publicar é enviar `{ "published": true }`; o servidor preenche `published_at`. Se faltar o mínimo, responde 400 dizendo o quê:

```json
{
  "name": "ValidationError",
  "message": "Faltam dados para publicar: endereço, fonte.",
  "action": "Preencha os campos indicados e publique novamente.",
  "status_code": 400
}
```

A mesma verificação vale ao editar um lugar já publicado: não dá para apagar um campo do mínimo sem despublicar.

### Agenda

`GET /events` aceita `from` e `to` (datas `AAAA-MM-DD`, inclusivas, no fuso de Fortaleza), `city` e `unpublished`. Sem `from`, começa agora; sem `to`, vai até 30 dias depois. Evento encerrado não aparece na lista, mas continua acessível pelo endereço, com `is_over: true`.

Cada item traz `slug`, `title`, `summary`, `city`, `starts_at`, `ends_at`, `price_level`, `price_note`, `photo` e `place` (`{ slug, name }` ou `null`). `GET /events/[slug]` acrescenta os outros campos de [`events`](../data-model.md#events), exceto `updated_by`, além de `is_over` e `is_outdated`.

Para quem tem `read:event:unpublished`, cada item traz também `published_at`, `verified_at`, `missing_required_fields` e `is_outdated`. Com `unpublished=true` vêm todos os rascunhos, sem olhar o período.

`POST` e `PATCH` seguem as regras dos lugares: rascunho por padrão, `published` para publicar e erro 400 com o que falta. `starts_at` e `ends_at` exigem o fuso (`2027-01-06T19:00:00-03:00`). O lugar vem em `place_slug`, define a cidade e só serve de endereço para publicar se também estiver publicado.

### Relatos

`POST /reports` recebe `{ kind, message, place_slug?, event_slug? }`. Rascunho não pode ser alvo. A resposta 201 traz o relato, e a tela agradece sem prometer prazo.

`GET /reports` traz os abertos, do mais antigo para o mais novo, cada um com `id`, `kind`, `message`, `username` de quem enviou (`null` se a conta foi excluída), `place` (`{ slug, name }` ou `null`), `event` (`{ slug, title }` ou `null`), `created_at` e `resolved_at`. `PATCH /reports/[id]` recebe `{ "resolved": true }`.

## O que testar

Além do caminho feliz e da validação, cada rota precisa de um teste para:

- anônimo consulta `/places` e `/events` sem ver rascunhos, e recebe 403 em `/reports`, `/invitations` e `/users`;
- testador recebe 403 ao criar ou editar, e 404 ao abrir rascunho;
- a resposta de `/users/[username]` nunca traz `email` nem `password`;
- convite usado não cria uma segunda conta; falha no cadastro não queima o convite;
- os casos de "aberto agora" do [modelo de dados](../data-model.md#aberto-agora), como teste de unidade.

Um teste de fluxo em `tests/integration/_use-cases/` percorre: visitante busca um lugar sem conta e não consegue alterar nada → testador envia um relato → curador corrige e resolve.
