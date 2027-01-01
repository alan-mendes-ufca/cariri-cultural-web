import { useState } from "react";
import { useCurrentUser } from "./PageLayout";
import ReportDialog from "./ReportDialog";
import Button from "./ui/Button";
export default function ReportButton({
  children,
  variant = "secondary",
  ...report
}) {
  const [open, setOpen] = useState(false);
  // Muda a cada abertura, para o formulário começar limpo.
  const [attempt, setAttempt] = useState(0);
  const user = useCurrentUser();
  // Sem conta, a API recusa o relato.
  if (user.error || !user.data?.features.includes("create:report")) return null;
  return (
    <>
      <Button
        variant={variant}
        onClick={() => {
          setAttempt(attempt + 1);
          setOpen(true);
        }}
      >
        {children}
      </Button>
      <ReportDialog
        key={attempt}
        open={open}
        onClose={() => setOpen(false)}
        {...report}
      />
    </>
  );
}
