import useSWR from "swr";
export async function api(
  path,
  { method = "GET", body, anonymous = false } = {},
) {
  let response;
  try {
    response = await fetch("/api/v1" + path, {
      method,
      credentials: anonymous ? "omit" : "same-origin",
      ...(body !== undefined
        ? {
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
          }
        : {}),
    });
  } catch {
    throw {
      message: "Não foi possível conectar.",
      action: "Confira a conexão e tente de novo.",
    };
  }
  const data = await response.json().catch(() => null);
  if (!response.ok || data === null)
    throw {
      message: data?.message || "Não foi possível concluir.",
      action: data?.action || "Tente de novo.",
      status: response.status,
    };
  return data;
}
export default function useApi(path, options = {}) {
  const { initial, ...requestOptions } = options;
  const result = useSWR(path, (key) => api(key, requestOptions), {
    shouldRetryOnError: false,
    // Veio no HTML: aparece na hora e é conferido pela API em seguida.
    fallbackData: initial ?? undefined,
  });
  const { data, error } = result;
  return {
    ...result,
    // Sem `path`, a página ainda não sabe o próprio endereço: também é espera.
    // Se não fosse, o HTML do servidor mostraria uma lista vazia.
    loading: !data && !error,
    empty: Array.isArray(data) && data.length === 0,
    expired: error?.status === 401,
  };
}
export function loginPath(path) {
  return "/entrar?next=" + encodeURIComponent(path);
}
export function safeNext(value) {
  return typeof value === "string" &&
    /^\/(?![/\\])/.test(value) &&
    !value.includes("\\")
    ? value
    : "/";
}
