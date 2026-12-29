import { useId } from "react";
import styles from "./controls.module.css";
export default function TextArea({
  label,
  name,
  value,
  onChange,
  maxLength,
  required,
  hint,
}) {
  const id = useId();
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <textarea
        id={id}
        name={name}
        value={value}
        onChange={onChange}
        maxLength={maxLength}
        required={required}
        aria-describedby={hint ? id + "-hint" : undefined}
        className={styles.input}
      />
      {hint && <small id={id + "-hint"}>{hint}</small>}
    </div>
  );
}
