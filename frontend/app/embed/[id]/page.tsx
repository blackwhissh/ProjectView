import { load, tint, Props } from "../../showcase/load";
export default async function Card({ params }: Props) {
  const { id } = await params,
    p = await load(id),
    color = tint(p.theme);
  return (
    <a
      className="publicCard"
      href={"/showcase/" + id}
      target="_blank"
      rel="noopener noreferrer"
      style={{
        borderColor: color,
        background:
          "radial-gradient(ellipse at 95% 0%," +
          color +
          "38,transparent 58%),#0e0d1b",
      }}
    >
      <div className="row">
        <span className="logo" />
        <b>Project Universe</b>
      </div>
      <h2>{p.repo}</h2>
      <p>{p.description}</p>
      <small style={{ color }}>
        {Object.keys(p.languages).slice(0, 4).join(" · ")}
      </small>
      <b style={{ color }}>Explore project ↗</b>
    </a>
  );
}
