exports.up = (pgm) => {
  // Busca sem depender de acento.
  pgm.createExtension("unaccent", { ifNotExists: true });

  pgm.createTable("places", {
    id: {
      type: "uuid",
      primaryKey: true,
      default: pgm.func("gen_random_uuid()"),
    },

    slug: { type: "varchar(140)", notNull: true, unique: true },
    name: { type: "varchar(120)", notNull: true },
    category: { type: "varchar(20)", notNull: true },
    city: { type: "varchar(60)", notNull: true },
    summary: { type: "varchar(200)" },
    address: { type: "text" },
    source: { type: "text" },
    verified_at: { type: "date" },
    description: { type: "text" },
    latitude: { type: "numeric(9,6)" },
    longitude: { type: "numeric(9,6)" },
    phone: { type: "text" },
    whatsapp: { type: "text" },
    instagram: { type: "text" },
    website: { type: "text" },

    // Nulo significa não informado.
    opening_hours: { type: "jsonb" },
    opening_note: { type: "text" },

    // Preenchido significa fechado por tempo indeterminado.
    closed_note: { type: "text" },

    // 0 a 3. Nulo significa não informado.
    price_level: { type: "smallint" },
    price_note: { type: "text" },
    service_format: { type: "varchar(20)" },
    menu_url: { type: "text" },
    rules: { type: "text" },
    accessibility: { type: "text" },
    safety: { type: "text" },
    keywords: { type: "text[]", notNull: true, default: "{}" },
    photos: { type: "jsonb", notNull: true, default: "[]" },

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

  pgm.addConstraint("places", "places_category_check", {
    check: "category IN ('cultura', 'fe', 'natureza', 'comida')",
  });

  pgm.addConstraint("places", "places_city_check", {
    check: `city IN (
      'Barbalha', 'Caririaçu', 'Crato', 'Farias Brito', 'Jardim',
      'Juazeiro do Norte', 'Missão Velha', 'Nova Olinda', 'Santana do Cariri'
    )`,
  });

  pgm.addConstraint("places", "places_price_level_check", {
    check: "price_level BETWEEN 0 AND 3",
  });

  pgm.addConstraint("places", "places_service_format_check", {
    check: "service_format IN ('mesa', 'self_service', 'rodizio', 'balcao')",
  });

  pgm.addConstraint("places", "places_coordinates_check", {
    check: "(latitude IS NULL) = (longitude IS NULL)",
  });

  pgm.addConstraint("places", "places_published_minimum_check", {
    check: `published_at IS NULL OR (
      summary IS NOT NULL AND address IS NOT NULL
      AND source IS NOT NULL AND verified_at IS NOT NULL
    )`,
  });
};

exports.down = false;
