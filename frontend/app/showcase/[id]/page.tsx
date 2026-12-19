import { notFound } from "next/navigation";
import Tour from "./Tour";
import { cache } from "react";
type Props = { params: Promise<{ id: string }> };
const load = cache(async (id: string) => {
  if (!/^[a-f0-9-]{36}$/.test(id)) notFound();
  const response = await fetch(
    (process.env.API_ORIGIN || "http://127.0.0.1:8080") +
      "/api/v1/public/" +
      id,
    { cache: "no-store" },
  );
  if (!response.ok) notFound();
  return response.json();
});
export async function generateMetadata({ params }: Props) {
  const p = await load((await params).id);
  return {
    title: p.repo,
    description: p.description,
    openGraph: { title: p.repo, description: p.description },
  };
}
export default async function Page({ params }: Props) {
  const p = await load((await params).id);
  return (
    <main className="stack max-w-3xl">
      <div className="brand">
        <span className="logo" />
        Project Universe
      </div>
      <section className="panel stack" style={{ borderColor: p.theme }}>
        <h1>{p.repo}</h1>
        <p>{p.description}</p>
        <small>{Object.keys(p.languages).join(" · ")}</small>
        {p.highlights.length > 0 && <Tour items={p.highlights} />}
      </section>
    </main>
  );
}
