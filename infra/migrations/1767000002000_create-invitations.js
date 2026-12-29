exports.up = (pgm) => {
  pgm.createTable("invitations", {
    id: {
      type: "uuid",
      primaryKey: true,
      default: pgm.func("gen_random_uuid()"),
    },

    note: {
      type: "varchar(60)",
    },

    // Nulo no primeiro convite, criado por script.
    created_by: {
      type: "uuid",
      references: "users",
      onDelete: "SET NULL",
    },

    used_by: {
      type: "uuid",
      references: "users",
      onDelete: "SET NULL",
    },

    // Preenchido significa usado, mesmo sem `used_by` (conta excluída).
    used_at: {
      type: "timestamptz",
    },

    expires_at: {
      type: "timestamptz",
      notNull: true,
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
};

exports.down = false;
