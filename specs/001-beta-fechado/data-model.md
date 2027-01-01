# Data Model: Beta fechado

Seis tabelas em Postgres 16. O motivo da divisão está em [research.md](research.md#r5-lugares-e-eventos-em-duas-tabelas).

Toda tabela tem `id uuid` com `gen_random_uuid()`, `created_at` e `updated_at` em `timestamptz`.

| Entidade | Tabela | Relações |
| :--- | :--- | :--- |
| Pessoa | `users` | tem sessões, relatos e um convite usado |
| Sessão | `sessions` | pertence a uma pessoa |
| Convite | `invitations` | criado e usado por pessoas |
| Lugar | `places` | tem eventos e relatos |
| Evento | `events` | pode acontecer em um lugar |
| Relato | `reports` | de uma pessoa, sobre um lugar, um evento ou o produto |

## `users`

| Coluna | Tipo | Validação |
| :--- | :--- | :--- |
| `username` | `varchar(30)`, único | 3 a 30 letras ou números. Índice único em `lower(username)` |
| `email` | `varchar(254)`, único | E-mail válido. Índice único em `lower(email)` |
| `password` | `varchar(60)` | Hash do bcrypt. A senha tem de 8 a 72 caracteres |
| `features` | `varchar[]`, padrão `{}` | Conjuntos definidos em [contracts/api.md](contracts/api.md#features) |

## `sessions`

Igual à da referência: `token` (`varchar(96)`, único), `user_id` e `expires_at` (30 dias, renovados a cada visita).

## `login_attempts`

`ip` e `created_at` de cada tentativa de entrar. Entrar com sucesso apaga as do mesmo IP, e cada nova tentativa apaga as que têm mais de 15 minutos.

## Excluir uma conta

Apagar a linha de `users` basta. As sessões vão junto (`ON DELETE CASCADE`). Em `reports.user_id`, `invitations.created_by`, `invitations.used_by` e `updated_by`, a referência vira nula (`ON DELETE SET NULL`): o relato fica, sem autoria.

## `invitations`

| Coluna | Tipo | Observação |
| :--- | :--- | :--- |
| `note` | `varchar(60)`, nulo | Para quem é, só para a curadoria se localizar |
| `created_by` | `uuid` → `users`, nulo | Nulo no primeiro convite, criado por script |
| `used_by` | `uuid` → `users`, nulo | |
| `used_at` | `timestamptz`, nulo | Preenchido significa usado, mesmo sem `used_by` |
| `expires_at` | `timestamptz` | Criação + 7 dias |

## `places`

| Coluna | Tipo | Para publicar | Observação |
| :--- | :--- | :---: | :--- |
| `slug` | `varchar(140)`, único | sim | Gerado do nome na criação; não muda depois. Se já existir, recebe um número: `cafe-central-2` |
| `name` | `varchar(120)` | sim | |
| `category` | `varchar(20)` | sim | `cultura`, `fe`, `natureza` ou `comida` |
| `city` | `varchar(60)` | sim | Lista fechada (abaixo) |
| `summary` | `varchar(200)` | sim | Uma frase: o que é e por que ir |
| `address` | `text` | sim | Rua, número e bairro, ou ponto de referência |
| `source` | `text` | sim | Como foi verificado: "Telefone, com a recepção" |
| `verified_at` | `date` | sim | Não aceita data futura |
| `description` | `text` | | História e contexto |
| `latitude`, `longitude` | `numeric(9,6)` | | As duas ou nenhuma |
| `phone`, `whatsapp`, `instagram`, `website` | `text` | | Só canais oficiais |
| `opening_hours` | `jsonb` | | Nulo significa não informado |
| `opening_note` | `text` | | "Fecha em feriados" |
| `closed_note` | `text` | | Preenchido significa fechado por tempo indeterminado |
| `price_level` | `smallint` | | 0 a 3; nulo significa não informado |
| `price_note` | `text` | | "Meia R$ 10; até 7 anos não paga" |
| `service_format` | `varchar(20)` | | `mesa`, `self_service`, `rodizio` ou `balcao`; só em `comida` |
| `menu_url` | `text` | | Só em `comida` |
| `rules`, `accessibility`, `safety` | `text` | | Acessibilidade descreve o recurso ("rampa na entrada"), nunca só "sim" |
| `keywords` | `text[]`, padrão `{}` | | Termos de busca: "museu", "fósseis" |
| `photos` | `jsonb`, padrão `[]` | | A primeira é a capa |
| `published_at` | `timestamptz` | | Nulo significa rascunho |
| `updated_by` | `uuid` → `users`, nulo | | |

O mínimo de publicação também é garantido no banco:

```sql
CHECK (published_at IS NULL OR (
  summary IS NOT NULL AND address IS NOT NULL
  AND source IS NOT NULL AND verified_at IS NOT NULL
))
```

**Cidades**: Barbalha, Caririaçu, Crato, Farias Brito, Jardim, Juazeiro do Norte, Missão Velha, Nova Olinda e Santana do Cariri. É a Região Metropolitana do Cariri; ampliar a lista é mudar uma constante no código.

**Preço por pessoa**: 0 gratuito · 1 até R$ 30 · 2 de R$ 31 a R$ 80 · 3 acima de R$ 80. As faixas são uma proposta inicial. Só preencher com valor em reais confirmado; "$$" de agregador vira nulo.

**Formato do `jsonb`**:

```json
{
  "opening_hours": [{ "weekday": 1, "opens": "11:00", "closes": "15:00" }],
  "photos": [
    {
      "path": "/photos/horto-1.jpg",
      "alt": "Estátua do Padre Cícero vista da base",
      "credit": "Nome do autor",
      "license": "CC BY-SA 4.0",
      "source_url": "https://commons.wikimedia.org/...",
      "focus": "top"
    }
  ]
}
```

`weekday` vai de 0 (domingo) a 6. Dois turnos no mesmo dia são dois itens. As fotos ficam em `public/photos/` e entram por commit. `focus` é opcional: `top`, `bottom`, `left` ou `right` dizem que parte da foto não pode ser cortada; sem ele, vale o centro.

## `events`

| Coluna | Tipo | Para publicar | Observação |
| :--- | :--- | :---: | :--- |
| `slug`, `title`, `summary` | como em `places` | sim | |
| `city` | `varchar(60)` | sim | Igual à do lugar, quando houver `place_id` |
| `starts_at` | `timestamptz` | sim | |
| `ends_at` | `timestamptz` | | **Nulo se a fonte não informa.** Não inventar 23h59 |
| `place_id` | `uuid` → `places` | um dos dois | |
| `address` | `text` | um dos dois | |
| `price_level`, `price_note` | como em `places` | | |
| `description`, `link_url`, `photos` | | | |
| `source`, `verified_at`, `published_at`, `updated_by` | como em `places` | fonte e data | |

Restrições: `ends_at` maior que `starts_at`; para publicar, `place_id` ou `address` preenchido.

## `reports`

| Coluna | Tipo | Observação |
| :--- | :--- | :--- |
| `user_id` | `uuid` → `users`, nulo | Nulo só se a conta for excluída |
| `kind` | `varchar(20)` | `wrong_data`, `missing_place` ou `feedback` |
| `place_id`, `event_id` | `uuid`, nulos | `wrong_data` exige exatamente um; os outros, nenhum |
| `message` | `text` | 1 a 1000 caracteres |
| `resolved_at` | `timestamptz`, nulo | |

Um relato nunca altera o catálogo sozinho. A curadoria confere e edita.

## Regras calculadas

### Aberto agora

`place.getOpenStatus(place, now)` devolve `{ status, changes_at }`, com `status` igual a `open`, `closed` ou `unknown`. O cálculo usa o fuso `America/Fortaleza`, porque o servidor roda em UTC.

- `closed_note` preenchido: `closed`, sem `changes_at`.
- `opening_hours` nulo: `unknown`.
- `closes` menor ou igual a `opens`: termina no dia seguinte.
- No minuto exato do fechamento já está fechado.

Casos de teste, com horário de domingo 11h–15h e de segunda a sábado 11h–15h e 18h–22h:

| Momento (Fortaleza) | Horário | `status` | `changes_at` |
| :--- | :--- | :--- | :--- |
| seg. 25/01/2027, 12h | acima | `open` | seg. 15h |
| seg. 25/01/2027, 15h | acima | `closed` | seg. 18h |
| dom. 24/01/2027, 19h | acima | `closed` | seg. 11h |
| `2027-01-25T02:00Z` (dom. 23h) | acima | `closed` | seg. 11h |
| sáb. 30/01/2027, 1h30 | sexta 18h–2h | `open` | sáb. 2h |
| sáb. 30/01/2027, 2h | sexta 18h–2h | `closed` | sex. 05/02, 18h |
| qualquer | todo dia 0h–0h | `open` | mais de 24 h à frente: mostrar "Aberto 24 horas" |
| qualquer | nulo | `unknown` | nulo |

O sistema não conhece feriados. A página avisa isso ao lado do horário.

### Informação antiga

`verified_at` com mais de 180 dias: a página mostra "Pode ter mudado".

### Campos ausentes

`place.getMissingFields(place)` lista, entre `opening_hours`, `price`, `contact`, `accessibility` e `photos`, o que está vazio. A página usa a lista para "Não informado"; a curadoria, para ordenar o trabalho. `closed_note` preenchido dispensa `opening_hours`.

`place.getMissingRequiredFields(place)` lista o que falta do mínimo: `summary`, `address`, `source` e `verified_at`. A mesma função decide se dá para publicar e monta a mensagem de erro.

## Consultas que precisam de cuidado

### Buscar lugares

Ignora acento e maiúsculas e exige todas as palavras, em qualquer ordem. Precisa da extensão `unaccent`, criada em migration.

```sql
SELECT * FROM places
WHERE published_at IS NOT NULL
  AND unaccent(lower(concat_ws(' ', name, city, summary, array_to_string(keywords, ' '))))
      LIKE ALL ($1::text[])
ORDER BY name;
```

`$1` recebe uma entrada por palavra, já sem acento: `["%padre%", "%cicero%"]`. Lista vazia devolve tudo. "Aberto agora" é filtrado em JavaScript, depois da consulta.

### Montar a agenda

Evento sem término conta até o fim do dia em que começa, no horário local. Evento de vários dias aparece enquanto durar.

```sql
SELECT * FROM events
WHERE published_at IS NOT NULL
  AND coalesce(
        ends_at,
        (date_trunc('day', starts_at AT TIME ZONE 'America/Fortaleza') + interval '1 day')
          AT TIME ZONE 'America/Fortaleza'
      ) > $1
  AND starts_at < $2
ORDER BY starts_at;
```

### Aceitar um convite

Criar a conta e gastar o convite precisam acontecer juntos, em uma única instrução ([motivo](research.md#r8-aceitar-o-convite-em-uma-só-instrução-sql)):

```sql
WITH claimed AS (
  UPDATE invitations SET used_at = now(), used_by = $2
  WHERE id = $1 AND used_at IS NULL AND expires_at > now()
  RETURNING id
)
INSERT INTO users (id, username, email, password, features)
SELECT $2, $3, $4, $5, $6 FROM claimed
RETURNING *;
```

`$2` é um UUID gerado no servidor com `crypto.randomUUID()`. Nenhuma linha devolvida significa convite inválido. Se o usuário ou o e-mail já existir, a instrução inteira falha e o convite continua valendo.

### Contar quem voltou

```sql
SELECT count(DISTINCT users.id)
FROM users
JOIN sessions ON sessions.user_id = users.id
WHERE sessions.updated_at >= users.created_at + interval '7 days';
```

## Importação dos 22 lugares

O script `infra/scripts/import-places.js` lê `infra/data/places.json`, montado a partir de `cariri-cultural-app/api/infra/seed.js`. Ele é idempotente por `slug` e **importa tudo como rascunho**: publicar depende de verificar.

| Tipo novo | Lugares |
| :--- | :--- |
| `cultura` (5) | Museu de Paleontologia, Mestre Noza, Fundação Casa Grande, Memorial Padre Cícero, Centro Cultural do Cariri |
| `fe` (3) | Colina do Horto, Catedral do Crato, Basílica das Dores |
| `natureza` (4) | Balneário do Caldas, Mirante do Caldas, Arajara Park, Sítio Fundão |
| `comida` (10) | Todos os restaurantes |

- As fotos livres listadas em `cariri-cultural-app/api/infra/fotos-commons.json` são baixadas para `public/photos/`, com crédito e licença. As ilustrativas dos restaurantes **não** são importadas.
- Memorial Padre Cícero recebe `closed_note`, se a reforma se confirmar.
- Ofertas são descartadas. O texto das atrações entra na descrição do lugar.
- Notas de outros serviços ("4,7 no Google") saem das descrições: envelhecem e não são nossas.
- Dos eventos, só a Romaria das Candeias ainda é futura.
