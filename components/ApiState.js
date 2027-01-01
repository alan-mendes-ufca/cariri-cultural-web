import { useEffect } from "react";
import { useRouter } from "next/router";
import { loginPath } from "./useApi";
import Notice from "./ui/Notice";
import Button from "./ui/Button";
import Skeleton from "./ui/Skeleton";
export function ApiError({ error, retry }) {
  return (
    <Notice variant="error">
      <p>{error.message}</p>
      <p>{error.action}</p>
      {retry && (
        <Button variant="secondary" onClick={retry}>
          Tentar de novo
        </Button>
      )}
    </Notice>
  );
}
export default function ApiState({ request, skeleton, children }) {
  const router = useRouter();
  useEffect(() => {
    if (request.expired && router.isReady)
      router.replace(loginPath(router.asPath));
  }, [request.expired, router]);
  if (request.loading || request.expired)
    return <Skeleton variant={skeleton} />;
  if (request.error)
    return <ApiError error={request.error} retry={request.mutate} />;
  return children;
}
