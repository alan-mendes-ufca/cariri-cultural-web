// Sem nenhum `import`, para que os scripts de `infra/scripts/` também o usem.

const anonymous = ["create:session", "read:invitation", "create:user"];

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
  "create:invitation",
  "read:invitation:all",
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
