exports.up = (pgm) => {
  pgm.createTable("events", {
    id: {
      type: "uuid",
      primaryKey: true,
      default: pgm.func("gen_random_uuid()"),
    },

    slug: { type: "varchar(140)", notNull: true, unique: true },
    title: { type: "varchar(120)", notNull: true },
    summary: { type: "varchar(200)" },
    city: { type: "varchar(60)", notNull: true },
    starts_at: { type: "timestamptz", notNull: true },

    // Nulo quando a fonte não informa.
    ends_at: { type: "timestamptz" },

    place_id: { type: "uuid", references: "places" },
    address: { type: "text" },

    // 0 a 3. Nulo significa não informado.
    price_level: { type: "smallint" },
    price_note: { type: "text" },
    description: { type: "text" },
    link_url: { type: "text" },
    photos: { type: "jsonb", notNull: true, default: "[]" },
    source: { type: "text" },
    verified_at: { type: "date" },

    // Nulo significa rascunho.
    published_at: { type: "timestamptz" },

    updated_by: {
      type: "uuid",
      references: "users",
      onDelete: "SET NULL",
    },

    created_at: {
      type: "timestamptz",
      notNull: true,
      default: pgm.func("now()"),
    },

    updated_at: {
      type: "timestamptz",
      notNull: true,
      default: pgm.func("now()"),
    },
  });

  pgm.addConstraint("events", "events_city_check", {
    check: `city IN (
      'Barbalha', 'Caririaçu', 'Crato', 'Farias Brito', 'Jardim',
      'Juazeiro do Norte', 'Missão Velha', 'Nova Olinda', 'Santana do Cariri'
    )`,
  });

  pgm.addConstraint("events", "events_price_level_check", {
    check: "price_level BETWEEN 0 AND 3",
  });

  pgm.addConstraint("events", "events_period_check", {
    check: "ends_at > starts_at",
  });

  pgm.addConstraint("events", "events_published_minimum_check", {
    check: `published_at IS NULL OR (
      summary IS NOT NULL AND source IS NOT NULL AND verified_at IS NOT NULL
      AND (place_id IS NOT NULL OR address IS NOT NULL)
    )`,
  });
};

exports.down = false;
