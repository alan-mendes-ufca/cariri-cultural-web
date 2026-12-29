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
    <div className={styles.shell}>
      <Head>
        <title>
          {title ? title + " | Cariri Cultural" : "Cariri Cultural"}
        </title>
        <meta name="robots" content="noindex,nofollow" />
      </Head>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link href="/" className={styles.logo}>
            <span className={styles.mark} aria-hidden="true" />
            Cariri Cultural
          </Link>
          {user ? (
            <nav aria-label="Navegação principal" className={styles.nav}>
              <Link
                href="/"
                className={styles.navItem}
                aria-current={
                  router.pathname === "/" ||
                  router.pathname.startsWith("/lugares/")
                    ? "page"
                    : undefined
                }
              >
                Lugares
              </Link>
              <Link
                href="/agenda"
                className={styles.navItem}
                aria-current={
                  router.pathname.startsWith("/agenda") ? "page" : undefined
                }
              >
                Agenda
              </Link>
              <Link
                href="/conta"
                className={styles.navItem}
                aria-current={router.pathname === "/conta" ? "page" : undefined}
              >
                Conta
              </Link>
              {curator && (
                <Link
                  href="/curadoria"
                  className={styles.navItem}
                  aria-current={
                    router.pathname.startsWith("/curadoria")
                      ? "page"
                      : undefined
                  }
                >
                  Curadoria
                </Link>
              )}
            </nav>
          ) : (
            <Link href="/entrar" className={styles.signIn}>
              Entrar <span aria-hidden="true">↗</span>
            </Link>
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
      <div className={styles.bunting} aria-hidden="true" />
      <footer className={styles.footer}>
        <span>Cariri Cultural</span>
        <Link href="/privacidade">Privacidade</Link>
      </footer>
    </div>
  );
}
