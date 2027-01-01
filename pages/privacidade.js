import PageLayout from "components/PageLayout";
import styles from "components/AccountViews.module.css";
export default function Privacidade() {
  return (
    <PageLayout title="Privacidade">
      <article className="stack">
        <header className="pageHeading">
          <h1>Privacidade</h1>
        </header>
        <div className={styles.policy}>
          <section>
            <h2>Para consultar</h2>
            <p>
              Ver lugares e eventos não exige conta, e não pedimos dados
              pessoais de quem só consulta.
            </p>
          </section>
          <section>
            <h2>Para quem administra</h2>
            <p>
              Guardamos nome de usuário, e-mail, senha protegida, permissões,
              sessões e as datas de criação e atualização da conta. Usamos um
              cookie de sessão para manter a conta conectada.
            </p>
            <p>
              Cada tentativa de entrar registra o endereço de IP, para barrar
              quem tenta adivinhar a senha. O registro é apagado depois de 15
              minutos, na tentativa seguinte.
            </p>
          </section>
        </div>
      </article>
    </PageLayout>
  );
}
