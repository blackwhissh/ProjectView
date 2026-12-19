import Tour from "./Tour";
import { load, Props, tint } from "../load";
export async function generateMetadata({ params }: Props) {
  const p = await load((await params).id);
  return {
    title: p.repo,
    description: p.description,
    metadataBase: new URL(process.env.APP_ORIGIN || "http://127.0.0.1:3000"),
    openGraph: {
      title: p.repo,
      description: p.description,
      images: [
        {
          url: "/showcase/" + (await params).id + "/preview",
          width: 1200,
          height: 630,
        },
      ],
    },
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
      <section className="panel stack" style={{ borderColor: tint(p.theme) }}>
        <h1>{p.repo}</h1>
        <p>{p.description}</p>
        <small>{Object.keys(p.languages).join(" · ")}</small>
        {p.highlights.length > 0 && <Tour items={p.highlights} />}
      </section>
    </main>
  );
}
