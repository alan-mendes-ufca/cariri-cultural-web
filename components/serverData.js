// Só para `getServerSideProps`: o visitante anônimo recebe o conteúdo já no HTML,
// o que também permite a prévia do link em aplicativos de mensagem.
import authorization from "models/authorization.js";
import event from "models/event.js";
import features from "models/features.js";
import place from "models/place.js";
const anonymous = { features: features.anonymous };
async function getPlace(slug) {
  const placeFound = await place.findOneBySlug(slug);
  return authorization.filterOutput(anonymous, "read:place", {
    ...placeFound,
    upcoming_events: await event.findUpcomingByPlaceId(placeFound.id),
  });
}
async function getEvent(slug) {
  return authorization.filterOutput(
    anonymous,
    "read:event",
    await event.findOneBySlug(slug),
  );
}
// Sem resultado, a tela busca pela API, que sabe quem está pedindo: a curadoria
// vê rascunhos, e as outras pessoas veem o erro com um próximo passo.
async function getProps(find, { params, req }) {
  const origin =
    (req.headers["x-forwarded-proto"] || "http").split(",")[0] +
    "://" +
    req.headers.host;
  try {
    const initial = await find(params.slug);
    // As datas do banco viram texto, como na API.
    return {
      props: { initial: JSON.parse(JSON.stringify(initial)), origin },
    };
  } catch (error) {
    if (error.name !== "NotFoundError") console.error(error);
    return { props: { initial: null, origin } };
  }
}
export const getPlaceProps = (context) => getProps(getPlace, context);
export const getEventProps = (context) => getProps(getEvent, context);
