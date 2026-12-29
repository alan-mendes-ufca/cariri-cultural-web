import Notice from "./Notice";
export default function EmptyState({ title, children }) {
  return (
    <Notice>
      <p>
        <strong>{title}</strong>
      </p>
      {children}
    </Notice>
  );
}
