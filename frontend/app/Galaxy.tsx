import { useEffect, useRef, useState } from "react";
import {
  Maximize2,
  Minimize2,
  Plus,
  Minus,
  ArrowUpRight,
  Orbit,
  RotateCcw,
} from "lucide-react";
import { labels, groups, Report } from "./data";

function random(seed: number) {
  return () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
const rnd = random(42),
  grid = Float32Array.from({ length: 65536 }, rnd);
function noise(x: number, y: number) {
  let i = Math.floor(x),
    j = Math.floor(y),
    u = x - i,
    v = y - j;
  u = u * u * (3 - 2 * u);
  v = v * v * (3 - 2 * v);
  const at = (a: number, b: number) => grid[(a & 255) + 256 * (b & 255)];
  return (
    (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) +
    (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v
  );
}
function cloud(x: number, y: number) {
  let n = 0,
    a = 0.52;
  for (let k = 0; k < 7; k++) {
    n += a * noise(x, y);
    x = x * 2.08 + 32;
    y = y * 2.08 + 8;
    a *= 0.52;
  }
  return n;
}
function space(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d")!,
    w = (canvas.width = 1560),
    h = (canvas.height = 600),
    img = ctx.createImageData(w, h);
  const rand = random(102);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const u = x / w,
        v = y / h,
        i = (y * w + x) * 4,
        a = cloud(u * 6, v * 4),
        d =
          v - 0.5 + (u - 0.5) * 0.51 + 0.13 * Math.sin(u * 8) + 0.3 * (a - 0.5);
      const amount =
        Math.pow(a, 3) *
          Math.exp(-d * d * 16) *
          1.6 *
          (0.45 + cloud(u * 14, v * 8)) +
        0.44 * Math.exp(-((u - 0.5) ** 2 * 30 + (v - 0.5) ** 2 * 8));
      img.data[i] = 6 + amount * (105 - 70 * u);
      img.data[i + 1] = 6 + amount * 42;
      img.data[i + 2] = 19 + amount * 167;
      img.data[i + 3] = 255;
    }
  ctx.putImageData(img, 0, 0);
  for (let i = 0; i < 4600; i++) {
    let x = rand() * w,
      y = rand() * h,
      r = rand() ** 6 * 1.25 + 0.3;
    ctx.fillStyle = "rgba(215,214,255," + (0.15 + rand() * 0.82) + ")";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 7);
    ctx.fill();
    if (i % 103 === 0) {
      ctx.fillStyle = "#c9beffa8";
      ctx.shadowColor = "#9277ff";
      ctx.shadowBlur = 10;
      ctx.fillRect(x - 4, y, 8, 0.8);
      ctx.fillRect(x, y - 4, 0.8, 8);
      ctx.shadowBlur = 0;
    }
  }
}
const positions = [
  [17, 40, 67],
  [34, 23, 48],
  [80, 33, 65],
  [68, 67, 61],
  [31, 69, 46],
  [89, 62, 38],
  [50, 47, 122],
];
const rgb = [
  [173, 96, 255],
  [69, 145, 255],
  [255, 155, 66],
  [37, 226, 181],
  [51, 196, 255],
  [255, 96, 165],
  [144, 76, 255],
];
function sphere(canvas: HTMLCanvasElement, k: number) {
  const ctx = canvas.getContext("2d")!,
    s = (canvas.width = canvas.height = k === 6 ? 360 : 190),
    img = ctx.createImageData(s, s),
    [r, g, b] = rgb[k],
    core = k === 6;
  for (let y = 0; y < s; y++)
    for (let x = 0; x < s; x++) {
      let u = (x / s) * 2 - 1,
        v = (y / s) * 2 - 1,
        d = u * u + v * v;
      if (d > 1) continue;
      let z = Math.sqrt(1 - d),
        a = Math.atan2(u, z),
        f = cloud(5 * a + 30, 7 * v + 20 + k * 7);
      const t = cloud(3 * a + 9, 20 * (v + 0.23 * u) + f * 1.8 + 30);
      const shade = Math.max(
        0,
        z * 0.43 -
          u * (k === 0 || k === 1 || k === 4 ? -0.68 : 0.68) -
          v * 0.52,
      );
      let c = core
        ? 0.32 + 1.24 * f + 0.58 * t
        : Math.pow(shade, 0.85) * (0.27 + 0.67 * t + 0.64 * f) + 0.035;
      let white = core
        ? Math.max(0, (f + t - 1.08) * 1.1) + 0.72 * Math.pow(d, 5)
        : Math.max(0, (shade - 0.48) * 0.87) * t +
          0.66 * Math.pow(d, 8) * shade;
      let rim = Math.pow(d, 13) * (0.38 + shade),
        i = (y * s + x) * 4;
      [r, g, b].forEach(
        (value, j) =>
          (img.data[i + j] =
            value * (c + rim) + white * 255 + (j === 2 ? 14 : 3)),
      );
      img.data[i + 3] = 255;
    }
  ctx.putImageData(img, 0, 0);
}
export default function Galaxy({
  report,
  name,
  open,
}: {
  report: Report;
  name: string;
  open: (s: string) => void;
}) {
  const ref = useRef<HTMLDivElement>(null),
    [zoom, setZoom] = useState(1),
    [full, setFull] = useState(false);
  useEffect(() => {
    const list = ref.current!.querySelectorAll("canvas");
    space(list[0]);
    list.forEach((c, i) => {
      if (i) sphere(c, i - 1);
    });
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFull(false);
    };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, []);
  return (
    <div ref={ref} className={"galaxy " + (full ? "full" : "")}>
      <canvas className="space" />
      <div className="sky" style={{ transform: "scale(" + zoom + ")" }}>
        <svg
          className="paths"
          viewBox="0 0 1000 400"
          preserveAspectRatio="none"
        >
          {[
            [188, 98, -18],
            [266, 116, 8],
            [340, 120, -7],
            [406, 146, 4],
            [474, 154, -9],
          ].map(([rx, ry, angle], i) => (
            <g key={i} transform={"rotate(" + angle + " 500 188)"}>
              <ellipse
                cx="500"
                cy="188"
                rx={rx}
                ry={ry}
                stroke={i % 2 ? "#a29cff55" : "#c4bfff66"}
                strokeWidth=".8"
                fill="none"
              />
              {[0.57, 2.4, 3.8, 5.5].map((t) => (
                <circle
                  key={t}
                  cx={(500 + rx * Math.cos(t + i)).toFixed(3)}
                  cy={(188 + ry * Math.sin(t + i)).toFixed(3)}
                  r={i % 2 ? 2 : 1.6}
                  fill="#dfd5ff"
                />
              ))}
            </g>
          ))}
        </svg>
        {positions.map(([x, y, d], i) => {
          const count = report.nodes.filter((n) => n.kind === groups[i]).length,
            core = i === 6;
          return (
            <button
              key={i}
              className={"planet p" + i}
              style={{
                left: x + "%",
                top: y + "%",
                width: "min(" + d + "px," + d * 0.106 + "cqw)",
                color: "rgb(" + rgb[i] + ")",
                visibility: core || count ? "visible" : "hidden",
              }}
              onClick={() => {
                setFull(false);
                open(groups[i] || "");
              }}
            >
              <canvas />
              {(core || i === 0 || i === 2) && <i />}
              <span>{core ? name : labels[i]}</span>
            </button>
          );
        })}
      </div>
      <div className="heroHead row">
        <Orbit className="accent" />
        <h2>Project Universe</h2>
        <button
          aria-label="Toggle fullscreen"
          className="glass ml-auto"
          onClick={() => setFull(!full)}
        >
          {full ? <Minimize2 /> : <Maximize2 />}
        </button>
      </div>
      <div className="heroFoot row">
        <button
          className="glass explore"
          onClick={() => {
            setFull(false);
            open("");
          }}
        >
          Explore universe <ArrowUpRight />
        </button>
        <div className="glass row ml-auto">
          <button
            aria-label="Zoom out"
            onClick={() => setZoom(Math.max(0.65, zoom - 0.15))}
          >
            <Minus />
          </button>
          <button aria-label="Reset zoom" onClick={() => setZoom(1)}>
            <RotateCcw />
          </button>
          <button
            aria-label="Zoom in"
            onClick={() => setZoom(Math.min(2, zoom + 0.15))}
          >
            <Plus />
          </button>
        </div>
      </div>
    </div>
  );
}
