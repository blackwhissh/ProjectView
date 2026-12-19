import { ImageResponse } from "next/og";
import { load, tint, Props } from "../../load";
export async function GET(_: Request, { params }: Props) {
  const p = await load((await params).id),
    color = tint(p.theme);
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        padding: 78,
        justifyContent: "center",
        color: "white",
        background: "linear-gradient(125deg,#090917,#241449)",
      }}
    >
      <div style={{ display: "flex", fontSize: 34, color }}>
        PROJECT UNIVERSE
      </div>
      <div style={{ display: "flex", fontSize: 62, marginTop: 60 }}>
        {p.repo.slice(0, 32)}
      </div>
      <div
        style={{
          display: "flex",
          fontSize: 32,
          marginTop: 32,
          color: "#d0ccec",
        }}
      >
        {p.description.slice(0, 145)}
      </div>
      <div style={{ display: "flex", fontSize: 26, marginTop: 48, color }}>
        {Object.keys(p.languages).slice(0, 5).join(" · ")}
      </div>
    </div>,
    {
      width: 1200,
      height: 630,
      headers: { "Cache-Control": "private, no-store" },
    },
  );
}
