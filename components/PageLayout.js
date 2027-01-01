import { useEffect } from "react";
import Head from "next/head";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/router";
import useApi, { loginPath } from "./useApi";
import { ApiError } from "./ApiState";
import Skeleton from "./ui/Skeleton";
import Notice from "./ui/Notice";
import ThemeButton from "./ThemeButton";
import styles from "./PageLayout.module.css";
export function useCurrentUser() {
  return useApi("/user");
}
export default function PageLayout({
  title,
  description,
  image,
  children,
  access = "public",
  wide = false,
}) {
  const router = useRouter();
  const session = useCurrentUser();
  const user = session.error ? undefined : session.data;
  const anonymous = [401, 403].includes(session.error?.status);
  const curator = user?.features.includes("update:place");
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
        <meta property="og:site_name" content="Cariri Cultural" />
        <meta property="og:title" content={title || "Cariri Cultural"} />
        {description && (
          <meta property="og:description" content={description} />
        )}
        {image && <meta property="og:image" content={image} />}
      </Head>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link href="/" className={styles.logo}>
            <Image
              src="/logo.svg"
              alt=""
              width={32}
              height={32}
              unoptimized
              priority
            />
            <span>Cariri Cultural</span>
          </Link>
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
            {user && (
              <Link
                href="/conta"
                className={styles.navItem}
                aria-current={router.pathname === "/conta" ? "page" : undefined}
              >
                Conta
              </Link>
            )}
            {curator && (
              <Link
                href="/curadoria"
                className={styles.navItem}
                aria-current={
                  router.pathname.startsWith("/curadoria") ? "page" : undefined
                }
              >
                Curadoria
              </Link>
            )}
            <ThemeButton />
          </nav>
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
        <div className={styles.footerLinks}>
          <Link href="/privacidade">Privacidade</Link>
          {anonymous && <Link href="/entrar">Entrar</Link>}
        </div>
      </footer>
    </div>
  );
}
