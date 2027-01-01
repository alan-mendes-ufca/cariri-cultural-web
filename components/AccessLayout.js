import Image from "next/image";
import PageLayout from "./PageLayout";
import styles from "./AccessLayout.module.css";
function Artwork() {
  return (
    <div className={styles.artwork} aria-hidden="true">
      <Image
        src="/cariri-gravura.webp"
        alt=""
        fill
        sizes="(max-width: 700px) 100vw, 500px"
        priority
      />
    </div>
  );
}
export default function AccessLayout({ title, children }) {
  return (
    <PageLayout title={title} wide>
      <div className={styles.access}>
        <Artwork />
        <section className={styles.accessCopy}>
          <h1>{title}</h1>
          {children}
        </section>
      </div>
    </PageLayout>
  );
}
