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
  variant,
  trailingAction,
  max,
}) {
  const id = useId();
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <div
        className={[styles.inputWrap, readOnly && styles.readOnly]
          .filter(Boolean)
          .join(" ")}
      >
        {variant === "search" && (
          <span className={styles.searchIcon} aria-hidden="true" />
        )}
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
          max={max}
          aria-describedby={hint ? id + "-hint" : undefined}
          className={styles.input}
        />
        {trailingAction && (
          <button
            className={styles.fieldAction}
            type="button"
            aria-pressed={trailingAction.pressed}
            onClick={trailingAction.onClick}
          >
            {trailingAction.label}
          </button>
        )}
      </div>
      {hint && <small id={id + "-hint"}>{hint}</small>}
    </div>
  );
}
