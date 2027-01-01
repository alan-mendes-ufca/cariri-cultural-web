import { Html, Head, Main, NextScript } from "next/document";
import webserver from "infra/webserver.js";
// Aplica o tema escolhido antes de desenhar, para a tela não piscar.
const applyTheme = `try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch{}`;
// Lugares e eventos têm a própria imagem de prévia.
const withOwnPreview = ["/lugares/[slug]", "/agenda/[slug]"];
export default function Document({ __NEXT_DATA__ }) {
  return (
    <Html lang="pt-BR">
      <Head>
        <link rel="icon" href="/logo.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/logo-180.png" />
        {!withOwnPreview.includes(__NEXT_DATA__.page) && (
          <meta
            property="og:image"
            content={webserver.origin + "/previa.jpg"}
          />
        )}
        <script dangerouslySetInnerHTML={{ __html: applyTheme }} />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
