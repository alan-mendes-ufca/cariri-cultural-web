import { useEffect } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import useApi, { loginPath } from "./useApi";
import { ApiError } from "./ApiState";
import Skeleton from "./ui/Skeleton";
import Notice from "./ui/Notice";
import styles from "./PageLayout.module.css";
export function useCurrentUser() {
  return useApi("/user");
}
export default function PageLayout({
  title,
  children,
  access = "public",
  wide = false,
}) {
  const router = useRouter();
  const session = useCurrentUser();
  const user = session.error ? undefined : session.data;
  const anonymous = [401, 403].includes(session.error?.status);
  const curator = user?.features.includes("read:invitation:all");
  const redirect = access !== "public" && anonymous;
  useEffect(() => {
    if (redirect && router.isReady) router.replace(loginPath(router.asPath));
  }, [redirect, router]);
  return (
    <>
      <Head>
        <title>
          {title ? title + " | Cariri Cultural" : "Cariri Cultural"}
        </title>
        <meta name="robots" content="noindex,nofollow" />
      </Head>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link href="/" className={styles.logo}>
            Cariri Cultural
          </Link>
          {user ? (
            <nav aria-label="Navegação principal" className={styles.nav}>
              <Link href="/">Lugares</Link>
              <span aria-disabled="true" title="Agenda em preparação">
                Agenda
              </span>
              <Link href="/conta">Conta</Link>
              {curator && <Link href="/curadoria/convites">Curadoria</Link>}
            </nav>
          ) : (
            <Link href="/entrar">Entrar</Link>
          )}
        </div>
      </header>
      <main
        className={[styles.main, wide && styles.wide].filter(Boolean).join(" ")}
      >
        {access !== "public" && (session.loading || redirect) ? (
          <Skeleton />
        ) : access !== "public" && session.error ? (
          <ApiError error={session.error} retry={session.mutate} />
        ) : access === "curator" && !curator ? (
          <Notice variant="error">
            Esta área é reservada à curadoria.{" "}
            <Link href="/">Voltar aos lugares</Link>
          </Notice>
        ) : typeof children === "function" ? (
          children(user)
        ) : (
          children
        )}
      </main>
      <footer className={styles.footer}>
        <Link href="/privacidade">Privacidade</Link>
      </footer>
    </>
  );
}
