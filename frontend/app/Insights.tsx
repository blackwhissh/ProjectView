import { owner } from "./relations";
import { useState } from "react";
import { api, Finding, Row, Project, Report } from "./data";
function downstream(all: Finding[], root: Finding) {
  const seen = new Set<Finding>([root]),
    queue = [root];
  for (const n of queue) {
    for (const item of all) {
      if (seen.has(item)) continue;
      if (
        (item.parent === n.name && owner(all, item) === n) ||
        (n.kind === "Dependency" &&
          item.name === n.parent &&
          owner(all, n) === item)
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
export function Compare({ list, csrf }: { list: Row[]; csrf: string }) {
  const [left, setLeft] = useState(""),
    [right, setRight] = useState(""),
    [pair, setPair] = useState<Project[]>(),
    [error, setError] = useState(""),
    [q, search] = useState(""),
    [busy, setBusy] = useState(false);
  const [response, setResponse] = useState<{
    summary: string;
    first: Finding[];
    second: Finding[];
  }>();
  const ready = list.filter((row) => row.status === "Ready");
  if (ready.length < 2) return null;
  const picker = (side: string, value: string, set: (v: string) => void) => (
    <select
      aria-label={side}
      value={value}
      onChange={(e) => {
        set(e.target.value);
        setPair(undefined);
        setResponse(undefined);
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
            maxLength={600}
            onChange={(e) => {
              search(e.target.value);
              setResponse(undefined);
            }}
          />
          <button
            className="btn"
            disabled={!q.trim() || busy}
            onClick={async () => {
              setBusy(true);
              setError("");
              try {
                setResponse(
                  await api("/projects/compare", csrf, "POST", {
                    left,
                    right,
                    question: q,
                  }),
                );
              } catch (e) {
                setError((e as Error).message);
              } finally {
                setBusy(false);
              }
            }}
          >
            Ask across both projects
          </button>
          {response && <p>{response.summary}</p>}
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
                  <p>
                    {r.nodes.filter((n) => n.kind === "Feature").length}{" "}
                    features · {r.nodes.filter((n) => n.kind === "API").length}{" "}
                    APIs · {r.events.length} recent events
                  </p>
                  {response && (
                    <div>
                      {(i ? response.second : response.first).map((n, j) => (
                        <p key={j}>
                          {n.detail} · {n.file}:{n.line}
                        </p>
                      ))}
                    </div>
                  )}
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

export function Observatory({
  r,
  inspect,
}: {
  r: Report;
  inspect: (n: Finding) => void;
}) {
  const checks = r.nodes.filter((n) => n.kind === "Review");
  const packages = r.nodes.filter((n) => n.kind === "Dependency");
  const advice = r.nodes.filter((n) => n.kind === "Recommendation");
  const paths = Object.keys(r.sampled),
    dates = Array.from(
      new Set(
        r.events
          .map((e) => e.date.slice(0, 10))
          .filter((v) => /^\d{4}-/.test(v)),
      ),
    )
      .sort()
      .slice(-14);
  const authors = Array.from(
    new Set(
      r.events.filter((e) => e.author !== "Release").map((e) => e.author),
    ),
  );
  const suggestions: string[] = [];
  if (!paths.some((s) => /readme/i.test(s)))
    suggestions.push(
      "Check whether new contributors have setup instructions. No README was sampled.",
    );
  if (
    !paths.some((s) => /test|spec/i.test(s)) &&
    r.nodes.some((n) => n.kind === "API")
  )
    suggestions.push(
      "Verify test coverage for detected API routes. The sample contains no test paths.",
    );
  if (packages.some((n) => n.detail.includes("unresolved version")))
    suggestions.push("Check package version constraints against a lockfile.");
  if (checks.length)
    suggestions.push(
      "Review flagged configuration privately before publishing.",
    );
  return (
    <>
      <section className="panel stack">
        <h2>Security observatory</h2>
        <p>
          Checks sampled files for possible embedded credentials and debug
          settings. This is a limited review. It does not certify that a
          repository is safe.
        </p>
        {checks.length ? (
          checks.map((n, i) => (
            <button className="item" onClick={() => inspect(n)} key={i}>
              {n.name} · {n.file}:{n.line}
            </button>
          ))
        ) : (
          <small>No indicators in the sample.</small>
        )}
        <details>
          <summary>Dependency inventory · {packages.length} references</summary>
          <p>
            Versions and licenses are shown when available from manifests. No
            live vulnerability feed is connected.
          </p>
          {packages.map((n, i) => (
            <button
              key={i}
              className="my-3 text-left"
              onClick={() => inspect(n)}
            >
              {n.name}
              <small>{n.detail}</small>
            </button>
          ))}
        </details>
      </section>
      <section className="panel stack">
        <h2>Product recommendations</h2>
        <small>Suggestions based on the sample · verify before planning</small>
        {advice.map((n, i) => (
          <button key={i} className="item" onClick={() => inspect(n)}>
            {n.name} · {n.detail}
          </button>
        ))}
        {suggestions.map((s) => (
          <p key={s}>{s}</p>
        ))}
        {!suggestions.length && !advice.length && (
          <p>No suggestions from the current sample.</p>
        )}
      </section>
      {!!dates.length && (
        <section className="panel stack">
          <h2>Collaboration map</h2>
          <small>
            Recent commit days · shared names may combine different authors
          </small>
          <div className="overflow-auto">
            <table className="w-full border-separate border-spacing-1 text-xs">
              <thead>
                <tr>
                  <th>Contributor</th>
                  {dates.map((d) => (
                    <th key={d} title={d}>
                      {d.slice(5)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {authors.map((a) => (
                  <tr key={a}>
                    <td className="min-w-32">{a}</td>
                    {dates.map((d) => {
                      const count = r.events.filter(
                        (e) => e.author === a && e.date.startsWith(d),
                      ).length;
                      return (
                        <td
                          key={d}
                          title={a + " · " + d + " · " + count + " commits"}
                          style={{
                            background:
                              "rgba(126,90,246," +
                              Math.min(0.95, 0.06 + count * 0.24) +
                              ")",
                          }}
                          className="rounded-md text-center min-w-12 p-2"
                        >
                          {count || "–"}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </>
  );
}
