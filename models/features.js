// Sem nenhum `import`, para que os scripts de `infra/scripts/` também o usem.

// O catálogo é público. Os convites estão desligados (docs/adr/0002): ninguém tem
// `create:invitation`, `read:invitation`, `read:invitation:all` nem `create:user`.
const anonymous = ["create:session", "read:place", "read:event"];

const tester = [
  "create:session",
  "read:session",
  "read:user",
  "update:user",
  "read:place",
  "read:event",
  "create:report",
];

const curator = [
  ...tester,
  "create:place",
  "update:place",
  "read:place:unpublished",
  "create:event",
  "update:event",
  "read:event:unpublished",
  "read:report",
  "update:report",
  "update:user:others",
  "create:migration",
  "read:migration",
  "read:status:all",
];

const features = {
  anonymous,
  tester,
  curator,
};

export default features;
