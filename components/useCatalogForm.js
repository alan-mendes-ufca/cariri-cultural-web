import { useState } from "react";
import { useRouter } from "next/router";
import { useSWRConfig } from "swr";
import { api, loginPath } from "./useApi";
import useUnsavedChanges from "./useUnsavedChanges";
// O que os formulários de lugar e de evento têm em comum: guardar os campos,
// salvar só o que mudou, publicar e avisar sobre alterações perdidas.
export default function useCatalogForm({
  collection,
  editPath,
  item,
  initialValues,
  toPayload,
}) {
  const router = useRouter();
  const { mutate } = useSWRConfig();
  const [values, setValues] = useState(initialValues);
  const [saved, setSaved] = useState(initialValues);
  const [published, setPublished] = useState(Boolean(item?.published_at));
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);
  const dirty = JSON.stringify(values) !== JSON.stringify(saved);
  useUnsavedChanges(dirty);
  function set(name, value) {
    setValues((current) => ({ ...current, [name]: value }));
    setSuccess("");
  }
  function field(name) {
    return {
      name,
      value: values[name],
      onChange: (event) => set(name, event.target.value),
    };
  }
  async function save(publication) {
    setBusy(true);
    setError(null);
    setSuccess("");
    try {
      const body = item
        ? getChanges(toPayload(values), toPayload(saved))
        : toPayload(values);
      if (publication !== undefined) body.published = publication;
      const result = await api(
        item ? collection + "/" + item.slug : collection,
        { method: item ? "PATCH" : "POST", body },
      );
      setSaved(values);
      setPublished(Boolean(result.published_at));
      await mutate(
        (key) => typeof key === "string" && /^\/(places|events)/.test(key),
      );
      if (item)
        setSuccess(
          publication === true
            ? "Publicado."
            : publication === false
              ? "Despublicado. Agora só a curadoria vê."
              : "Alterações salvas.",
        );
      else await router.replace(editPath + result.slug + "?salvo=1");
    } catch (error) {
      if (error.status === 401) await router.replace(loginPath(router.asPath));
      else setError(error);
    } finally {
      setBusy(false);
    }
  }
  return {
    values,
    set,
    field,
    save,
    dirty,
    published,
    error,
    success,
    busy,
  };
}
function getChanges(payload, savedPayload) {
  return Object.fromEntries(
    Object.entries(payload).filter(
      ([key, value]) =>
        JSON.stringify(value) !== JSON.stringify(savedPayload[key]),
    ),
  );
}
