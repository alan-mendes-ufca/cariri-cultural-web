import { useState } from "react";
import TextField from "./ui/TextField";
export default function PasswordField({
  value,
  onChange,
  newPassword = false,
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="stack">
      <TextField
        label={newPassword ? "Nova senha" : "Senha"}
        value={value}
        onChange={onChange}
        type={visible ? "text" : "password"}
        autoComplete={newPassword ? "new-password" : "current-password"}
        required
        minLength={newPassword ? 8 : undefined}
        maxLength={newPassword ? 72 : undefined}
      />
      <label className="row touchTarget">
        <input
          type="checkbox"
          checked={visible}
          onChange={(event) => setVisible(event.target.checked)}
        />{" "}
        Mostrar senha
      </label>
    </div>
  );
}
