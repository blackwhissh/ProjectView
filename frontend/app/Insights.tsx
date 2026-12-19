import { useState } from "react";
import { api, Finding, Row, Project, Report } from "./data";
function downstream(all: Finding[], root: Finding) {
  const seen = new Set<Finding>([root]),
    queue = [root];
  for (const n of queue) {
    for (const item of all) {
      if (seen.has(item)) continue;
      if (
        (item.parent === n.name &&
          (item.file === n.file || n.confidence === "Demo")) ||
        (n.kind === "Dependency" &&
          item.name === n.parent &&
          item.file === n.file)
      ) {
        seen.add(item);
        queue.push(item);
      }
    }
  }
  return queue.slice(1);
}
export function Impact({
  nodes,
  inspect,
}: {
  nodes: Finding[];
  inspect: (n: Finding) => void;
}) {
  const [index, set] = useState(0);
  const root = nodes[index] || nodes[0];
  if (!root) return null;
  const links = downstream(nodes, root);
  return (
    <section className="panel stack">
      <h2>Change impact</h2>
      <p>
        What could be affected if this item changed? This prediction follows
        recorded relationships. Missing links can hide dependencies.
      </p>
      <select
        aria-label="Change target"
        value={index}
        onChange={(e) => set(+e.target.value)}
      >
        {nodes.map((n, i) => (
          <option value={i} key={i}>
            {n.kind} · {n.name} · {n.file}
          </option>
        ))}
      </select>
      <button onClick={() => inspect(root)}>Inspect {root.name}</button>
      <small>{links.length} potentially affected findings</small>
      {links.slice(0, 20).map((n, i) => (
        <button className="item" key={i} onClick={() => inspect(n)}>
          {n.name}
          <small>
            {n.kind} · linked to {n.parent || root.name}
          </small>
        </button>
      ))}
    </section>
  );
}
export function Compare({ list }: { list: Row[] }) {
  const [left, setLeft] = useState(""),
    [right, setRight] = useState(""),
    [pair, setPair] = useState<Project[]>(),
    [error, setError] = useState(""),
    [q, search] = useState(""),
    [busy, setBusy] = useState(false);
  const ready = list.filter((row) => row.status === "Ready");
  if (ready.length < 2) return null;
  const picker = (side: string, value: string, set: (v: string) => void) => (
    <select
      aria-label={side}
      value={value}
      onChange={(e) => {
        set(e.target.value);
        setPair(undefined);
      }}
    >
      <option value="">Select project</option>
      {ready.map((p) => (
        <option key={p.id} value={p.id}>
          {p.repo}
        </option>
      ))}
    </select>
  );
  async function compare() {
    setBusy(true);
    setError("");
    try {
      setPair(
        await Promise.all([left, right].map((id) => api("/projects/" + id))),
      );
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="panel stack">
      <h2>Compare projects</h2>
      <div className="row flex-wrap">
        {picker("First repository", left, setLeft)}
        {picker("Second repository", right, setRight)}
        <button
          className="btn"
          disabled={busy || !left || !right || left === right}
          onClick={compare}
        >
          Compare
        </button>
      </div>
      {error && <p>{error}</p>}
      {pair && (
        <>
          <input
            value={q}
            placeholder="Search evidence across both projects"
            onChange={(e) => search(e.target.value)}
          />
          <div className="split">
            {pair.map((p, i) => {
              const r = p.report!,
                other = pair[1 - i].report!;
              const dependencies = (report: Report) =>
                new Set(
                  report.nodes
                    .filter((n) => n.kind === "Dependency")
                    .map((n) => n.name),
                );
              const unique = [...dependencies(r)].filter(
                (n) => !dependencies(other).has(n),
              );
              const found = r.nodes.filter((n) =>
                (n.name + " " + n.detail)
                  .toLowerCase()
                  .includes(q.toLowerCase()),
              );
              return (
                <div key={p.id} className="panel stack">
                  <h2>{p.repo}</h2>
                  <p>
                    {r.files} files · {r.nodes.length} findings · {r.stars}{" "}
                    stars
                  </p>
                  <p>{Object.keys(r.languages).join(" · ")}</p>
                  <small>Dependencies only found in this sample</small>
                  <p>{unique.join(", ") || "None detected"}</p>
                  {q && (
                    <>
                      <b>{found.length} matches</b>
                      {found.slice(0, 10).map((n, j) => (
                        <p key={j}>
                          {n.name} · {n.file}:{n.line}
                        </p>
                      ))}
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
