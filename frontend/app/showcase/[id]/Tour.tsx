"use client";
import { useState } from "react";
export default function Tour({
  items,
}: {
  items: { name: string; confidence: string; detail: string }[];
}) {
  const [i, set] = useState(0);
  return (
    <section className="panel stack">
      <small>
        {i + 1} / {items.length} · {items[i].confidence}
      </small>
      <h2>{items[i].name}</h2>
      <p>{items[i].detail}</p>
      <div className="row">
        <button disabled={!i} onClick={() => set(i - 1)}>
          Back
        </button>
        <button className="primary" onClick={() => set((i + 1) % items.length)}>
          {i === items.length - 1 ? "Restart" : "Next"}
        </button>
      </div>
    </section>
  );
}
