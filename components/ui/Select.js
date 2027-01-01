import { useId } from "react";
import styles from "./controls.module.css";
export default function Select({
  label,
  value,
  onChange,
  name,
  options,
  required,
  filter,
  hideLabel,
}) {
  const id = useId();
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={hideLabel && "srOnly"}>
        {label}
      </label>
      <div className={styles.selectWrap}>
        <select
          id={id}
          name={name}
          value={value}
          onChange={onChange}
          required={required}
          className={[styles.input, filter && value && styles.selected]
            .filter(Boolean)
            .join(" ")}
        >
          {options.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
