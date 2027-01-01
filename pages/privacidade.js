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
            <h2>O que guardamos</h2>
            <p>
              Nome de usuário, e-mail, senha protegida e permissões da conta.
              Guardamos também os dados da sessão, do convite, os relatos que
              você envia e as datas de criação e atualização da conta.
            </p>
          </section>
          <section>
            <h2>Por que guardamos</h2>
            <p>
              Esses dados permitem entrar, controlar o acesso ao beta fechado e
              entender se as pessoas voltam a usar o Cariri Cultural. O e-mail
              da conta é visível à própria pessoa.
            </p>
            <p>Usamos um cookie de sessão para manter sua conta conectada.</p>
          </section>
          <section>
            <h2>Exclusão da conta</h2>
            <p>
              Se quiser excluir seus dados, fale com quem te convidou e peça a
              exclusão da conta. As sessões são apagadas e os convites usados e
              relatos ficam sem identificação pessoal.
            </p>
          </section>
        </div>
      </article>
    </PageLayout>
  );
}
