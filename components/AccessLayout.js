import Image from "next/image";
import PageLayout from "./PageLayout";
import Button from "./ui/Button";
import TextLink from "./ui/TextLink";
import styles from "./AccessLayout.module.css";
// Fotos dos próprios lugares, com autor e licença. Ficam aqui porque a API só
// mostra o catálogo a quem tem conta.
const showcase = [
  {
    name: "Basílica das Dores",
    city: "Juazeiro do Norte",
    path: "/photos/basilica-santuario-nossa-senhora-das-dores-01.webp",
    credit: "Paróquia Basílica Menor Santuário N. Sra. das Dores",
    license: "CC0",
    source:
      "https://commons.wikimedia.org/wiki/File:Bas%C3%ADlica_Nossa_Senhora_das_Dores_Juazeiro_do_Norte.jpg",
  },
  {
    name: "Centro Mestre Noza",
    city: "Juazeiro do Norte",
    path: "/photos/centro-de-cultura-popular-mestre-noza-01.webp",
    credit: "MTur Destinos",
    license: "Domínio público",
    source:
      "https://commons.wikimedia.org/wiki/File:NadimMaluf_CentroDeCulturaMestreNoza_JuazeiroDoNorte_CE_(26106338737).jpg",
  },
  {
    name: "Fundação Casa Grande",
    city: "Nova Olinda",
    path: "/photos/fundacao-casa-grande-memorial-do-homem-kariri-01.webp",
    credit: "Allan Patrick (redimensionada e convertida para WebP)",
    license: "CC BY-SA 2.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Funda%C3%A7%C3%A3o_Casa_Grande,_Nova_Olinda_(Cear%C3%A1).jpg",
  },
];
function Artwork({ access = false }) {
  return (
    <div
      className={[styles.artwork, access && styles.accessArt]
        .filter(Boolean)
        .join(" ")}
      aria-hidden="true"
    >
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
export function Presentation() {
  return (
    <div className="stack">
      <section className={styles.presentation}>
        <div className={styles.presentationCopy}>
          <h1>Descubra o Cariri Cultural</h1>
          <p>
            Encontre lugares e eventos no Cariri com informação verificada para
            decidir aonde ir.
          </p>
          <Button href="/entrar">
            Entrar <span aria-hidden="true">↗</span>
          </Button>
          <p className={styles.betaNote}>
            O beta é só para pessoas convidadas.
          </p>
        </div>
        <Artwork />
      </section>
      <section
        className={styles.showcase}
        aria-label="Alguns lugares do Cariri"
      >
        {showcase.map((photo) => (
          <figure key={photo.path}>
            <div className={styles.showcasePhoto}>
              <Image
                src={photo.path}
                alt=""
                fill
                sizes="(max-width: 700px) 100vw, 330px"
              />
            </div>
            <figcaption>
              <strong>{photo.name}</strong>
              <span>{photo.city}</span>
              <small>
                Foto: {photo.credit} · {photo.license} ·{" "}
                <TextLink href={photo.source}>Fonte</TextLink>
              </small>
            </figcaption>
          </figure>
        ))}
      </section>
    </div>
  );
}
export default function AccessLayout({ title, children }) {
  return (
    <PageLayout title={title} wide>
      <div className={styles.access}>
        <Artwork access />
        <section className={styles.accessCopy}>
          <h1>{title}</h1>
          {children}
        </section>
      </div>
    </PageLayout>
  );
}
