import { useState } from "react";
import TextField from "./ui/TextField";
export default function PasswordField({
  value,
  onChange,
  newPassword = false,
}) {
  const [visible, setVisible] = useState(false);
  return (
    <TextField
      label={newPassword ? "Nova senha" : "Senha"}
      value={value}
      onChange={onChange}
      type={visible ? "text" : "password"}
      autoComplete={newPassword ? "new-password" : "current-password"}
      required
      minLength={newPassword ? 8 : undefined}
      maxLength={newPassword ? 72 : undefined}
      trailingAction={{
        label: visible ? "Ocultar senha" : "Mostrar senha",
        pressed: visible,
        onClick: () => setVisible((value) => !value),
      }}
    />
  );
}
