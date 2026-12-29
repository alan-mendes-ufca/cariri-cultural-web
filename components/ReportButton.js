import { useState } from "react";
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
