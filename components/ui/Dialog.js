import { useEffect, useRef, useId } from "react";
import Button from "./Button";
import styles from "./controls.module.css";
export default function Dialog({ open, onClose, title, children }) {
  const ref = useRef(null);
  const id = useId();
  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      onCancel={onClose}
      className={styles.dialog}
    >
      <div className="stack">
        <h2 id={id}>{title}</h2>
        {children}
        <Button variant="secondary" onClick={onClose}>
          Fechar
        </Button>
      </div>
    </dialog>
  );
}
