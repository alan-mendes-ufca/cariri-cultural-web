import PageLayout from "./PageLayout";
import styles from "./AccessLayout.module.css";
export default function AccessLayout({ title, children }) {
  return (
    <PageLayout title={title}>
      <section className={styles.access}>
        <h1>{title}</h1>
        {children}
      </section>
    </PageLayout>
  );
}
