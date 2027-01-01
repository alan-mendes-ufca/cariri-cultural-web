exports.up = (pgm) => {
  // Só as tentativas recentes: `models/loginAttempt.js` apaga as antigas.
  pgm.createTable("login_attempts", {
    id: {
      type: "uuid",
      primaryKey: true,
      default: pgm.func("gen_random_uuid()"),
    },

    ip: { type: "text", notNull: true },

    created_at: {
      type: "timestamptz",
      notNull: true,
      default: pgm.func("now()"),
    },
  });

  pgm.createIndex("login_attempts", ["ip", "created_at"]);
};

exports.down = false;
