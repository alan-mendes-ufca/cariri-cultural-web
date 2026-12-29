import { useId } from "react";
import styles from "./controls.module.css";
export default function TextField({
  label,
  type = "text",
  name,
  value,
  defaultValue,
  onChange,
  required,
  autoComplete,
  minLength,
  maxLength,
  placeholder,
  readOnly,
  hint,
}) {
  const id = useId();
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        name={name}
        type={type}
        value={value}
        defaultValue={defaultValue}
        onChange={onChange}
        required={required}
        autoComplete={autoComplete}
        minLength={minLength}
        maxLength={maxLength}
        placeholder={placeholder}
        readOnly={readOnly}
        aria-describedby={hint ? id + "-hint" : undefined}
        className={styles.input}
      />
      {hint && <small id={id + "-hint"}>{hint}</small>}
    </div>
  );
}
