import Image from "next/image";
import styles from "./Banner.module.css";
export default function Banner({ title, children }) {
  return (
    <header className={styles.banner}>
      <div className={styles.copy}>
        <h1>{title}</h1>
        <p>{children}</p>
      </div>
      <div className={styles.art} aria-hidden="true">
        <Image
          src="/cariri-gravura.webp"
          alt=""
          fill
          sizes="(max-width: 1040px) 60vw, 600px"
          priority
        />
      </div>
    </header>
  );
}
