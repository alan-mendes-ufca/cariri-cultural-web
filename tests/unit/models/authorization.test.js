import authorization from "models/authorization.js";
import { InternalServerError } from "infra/errors.js";

describe("models/authorization.js", () => {
  describe(".can()", () => {
    test("without `user`", () => {
      expect(() => {
        authorization.can();
      }).toThrow(InternalServerError);
    });

    test("without `user.features`", () => {
      const createdUser = {
        username: "UserWithoutFeatures",
      };

      expect(() => {
        authorization.can(createdUser);
      }).toThrow(InternalServerError);
    });

    test("with unknown `feature`", () => {
      const createdUser = {
        features: [],
      };

      expect(() => {
        authorization.can(createdUser, "unknown:feature");
      }).toThrow(InternalServerError);
    });

    test("with valid `user` and known `feature`", () => {
      const createdUser = {
        features: ["create:user"],
      };

      expect(authorization.can(createdUser, "create:user")).toBe(true);
    });
  });

  describe(".can() with `update:user`", () => {
    test("own account, another account and `update:user:others`", () => {
      const tester = { id: 1, features: ["update:user"] };
      const curator = {
        id: 3,
        features: ["update:user", "update:user:others"],
      };

      expect(authorization.can(tester, "update:user", { id: 1 })).toBe(true);
      expect(authorization.can(tester, "update:user", { id: 2 })).toBe(false);
      expect(authorization.can(curator, "update:user", { id: 2 })).toBe(true);
    });
  });

  describe(".filterOutput()", () => {
    test("without `user`", () => {
      expect(() => {
        authorization.filterOutput();
      }).toThrow(InternalServerError);
    });

    test("without `user.features`", () => {
      const createdUser = {
        username: "UserWithoutFeatures",
      };

      expect(() => {
        authorization.filterOutput(createdUser);
      }).toThrow(InternalServerError);
    });

    test("with unknown `feature`", () => {
      const createdUser = {
        features: [],
      };

      expect(() => {
        authorization.filterOutput(createdUser, "unknown:feature");
      }).toThrow(InternalServerError);
    });

    test("with valid `user`, known `feature` but no `resource`", () => {
      const createdUser = {
        features: ["read:user"],
      };

      expect(() => {
        authorization.filterOutput(createdUser, "read:user");
      }).toThrow(InternalServerError);
    });

    test("with valid `user`, known `feature` and `resource`", () => {
      const createdUser = {
        features: ["read:user"],
      };

      const resource = {
        id: 1,
        username: "resource",
        features: ["read:user"],
        created_at: "2026-01-01T00:00:00.000Z",
        updated_at: "2026-01-01T00:00:00.000Z",
        email: "resource@resource.com",
        password: "resource",
      };

      const result = authorization.filterOutput(
        createdUser,
        "read:user",
        resource,
      );

      expect(result).toEqual({
        id: 1,
        username: "resource",
        features: ["read:user"],
        created_at: "2026-01-01T00:00:00.000Z",
        updated_at: "2026-01-01T00:00:00.000Z",
      });
    });

    test("with `read:user:self` and another person as `resource`", () => {
      const result = authorization.filterOutput(
        { id: 1, features: ["read:user"] },
        "read:user:self",
        { id: 2, username: "outra", email: "outra@curso.dev", features: [] },
      );

      expect(result).toBeUndefined();
    });

    test("with `read:user:self` and own `resource`", () => {
      const self = {
        id: 1,
        username: "propria",
        email: "propria@curso.dev",
        password: "hash",
        features: ["read:user"],
        created_at: "2026-01-01T00:00:00.000Z",
        updated_at: "2026-01-01T00:00:00.000Z",
      };

      expect(authorization.filterOutput(self, "read:user:self", self)).toEqual({
        id: 1,
        username: "propria",
        email: "propria@curso.dev",
        features: ["read:user"],
        created_at: "2026-01-01T00:00:00.000Z",
        updated_at: "2026-01-01T00:00:00.000Z",
      });
    });

    test("with `read:session` from another person", () => {
      const result = authorization.filterOutput(
        { id: 1, features: ["read:session"] },
        "read:session",
        { id: 9, user_id: 2, token: "segredo" },
      );

      expect(result).toBeUndefined();
    });
  });
});
