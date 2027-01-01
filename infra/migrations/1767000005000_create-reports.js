exports.up = (pgm) => {
  pgm.createTable("reports", {
    id: {
      type: "uuid",
      primaryKey: true,
      default: pgm.func("gen_random_uuid()"),
    },

    // Nulo só se a conta for excluída.
    user_id: {
      type: "uuid",
      references: "users",
      onDelete: "SET NULL",
    },

    kind: { type: "varchar(20)", notNull: true },
    place_id: { type: "uuid", references: "places" },
    event_id: { type: "uuid", references: "events" },
    message: { type: "text", notNull: true },
    resolved_at: { type: "timestamptz" },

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

  pgm.addConstraint("reports", "reports_kind_check", {
    check: "kind IN ('wrong_data', 'missing_place', 'feedback')",
  });

  // Dado errado aponta para um lugar ou um evento; os outros, para nada.
  pgm.addConstraint("reports", "reports_target_check", {
    check: `num_nonnulls(place_id, event_id) =
      CASE WHEN kind = 'wrong_data' THEN 1 ELSE 0 END`,
  });

  pgm.addConstraint("reports", "reports_message_check", {
    check: "char_length(message) BETWEEN 1 AND 1000",
  });
};

exports.down = false;
