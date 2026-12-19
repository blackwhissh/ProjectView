import { cache } from "react";
import { notFound } from "next/navigation";

export const load = cache(async (id: string) => {
  if (!/^(?:[a-z][a-z0-9-]{2,31}|[0-9a-f-]{36})$/.test(id)) notFound();
  const response = await fetch(
    (process.env.API_ORIGIN || "http://127.0.0.1:8080") +
      "/api/v1/public/" +
      id,
    { cache: "no-store", signal: AbortSignal.timeout(6000) },
  );
  if (response.status === 404) notFound();
  if (!response.ok) throw Error("Showcase service unavailable");
  return response.json();
});
export function tint(theme: string) {
  return theme === "blue"
    ? "#65b4ff"
    : theme === "teal"
      ? "#54e0be"
      : "#ae8bff";
}
export type Props = { params: Promise<{ id: string }> };
