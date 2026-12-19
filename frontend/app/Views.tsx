import { useState, useEffect } from "react";
import Publishing from "./Publishing";
import { Impact, Observatory } from "./Insights";
import dynamic from "next/dynamic";
import { Project, Report, Finding, Answer, title } from "./data";
import {
  ArrowRight,
  Plus,
  ChevronLeft,
  ChevronRight,
  Trash2,
} from "lucide-react";
const Diagram = dynamic(() => import("./Maps").then((m) => m.Diagram), {
  ssr: false,
  loading: () => <p>Loading diagram…</p>,
});
const Universe = dynamic(() => import("./Maps").then((m) => m.Universe), {
  ssr: false,
  loading: () => <p>Loading universe…</p>,
});
type Props = {
  p: Project;
  r: Report;
  page: number;
  filter: string;
  inspect: (n: Finding) => void;
  go: (page: number) => void;
  task: (fn: () => Promise<void>) => Promise<void>;
  busy: boolean;
  save: (path: string, method: string, data: unknown) => Promise<void>;
  startImport: () => void;
};
export default function Views({
  p,
  r,
  page,
  filter,
  inspect,
  go,
  task,
  busy,
  save,
  startImport,
}: Props) {
  const [kind, setKind] = useState(
      ({ 3: "Feature", 4: "Persona", 5: "Use case" } as Record<number, string>)[
        page
      ] || filter,
    ),
    [query, setQuery] = useState(""),
    [mode, setMode] = useState("2D"),
    [webgl, setWebgl] = useState(false),
    [question, setQuestion] = useState(""),
    [chat, add] = useState<{ question: string; answer: Answer }[]>(
      p.chat || [],
    ),
    [step, setStep] = useState(0),
    [audience, setAudience] = useState("Simple"),
    [offset, setOffset] = useState(0),
    [limit, more] = useState(36);
  const demo = p.id === "demo",
    nodes = r.nodes,
    defaultSteps = nodes
      .filter((n) => ["Feature", "Persona", "Use case"].includes(n.kind))
      .slice(0, 10);
  const [steps, setSteps] = useState(
    p.tour?.some((name) => nodes.some((n) => n.id === name || n.name === name))
      ? p.tour.filter((name) =>
          nodes.some((n) => n.id === name || n.name === name),
        )
      : (defaultSteps.length
          ? defaultSteps
          : nodes.filter((n) => n.kind !== "Review").slice(0, 6)
        ).map((n) => n.id || n.name),
  );
  const tour = steps
    .map((s) => nodes.find((n) => (n.id || n.name) === s || n.name === s))
    .filter((n): n is Finding => !!n);
  useEffect(() => {
    if (page === 2 && document.createElement("canvas").getContext("webgl2")) {
      setWebgl(true);
      setMode("3D");
    }
  }, [page]);
  const items = nodes.filter(
    (n) =>
      (!kind || kind === n.kind) &&
      (n.name + " " + n.detail + " " + n.file)
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  function ask(q: string) {
    if (!q.trim()) return;
    task(async () => {
      if (demo) {
        const refs = nodes
          .filter((n) =>
            q
              .toLowerCase()
              .split(/\W+/)
              .some(
                (t) =>
                  t.length > 3 &&
                  (n.name + " " + n.detail + " " + n.kind)
                    .toLowerCase()
                    .includes(t.replace(/s$/, "")),
              ),
          )
          .slice(0, 5);
        add([
          ...chat,
          {
            question: q,
            answer: {
              sources: refs,
              text: refs.length
                ? "Demo evidence search\n" +
                  refs.map((n) => n.detail).join("\n")
                : "No matching evidence in this demo.",
            },
          },
        ]);
      } else await save("/ask", "POST", { question: q, mode: audience });
      setQuestion("");
    });
  }
  if (page === 7)
    return (
      <div className="panel stack">
        <h2>Ask about {title(p)}</h2>
        {!demo && !r.restricted && (
          <label className="row">
            AI explanation style
            <select
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
            >
              {[
                "Simple",
                "Business",
                "Technical",
                "Developer",
                "Investor",
                "Product",
              ].map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
          </label>
        )}
        <p>
          {demo
            ? "Demo answers use local evidence search."
            : "Answers use indexed findings. AI is optional and disabled for private repositories."}
        </p>
        <div className="row flex-wrap">
          {[
            "What features are available?",
            "Which APIs are used?",
            "Explain dependencies",
          ].map((q) => (
            <button
              className="btn"
              key={q}
              disabled={busy}
              onClick={() => ask(q)}
            >
              {q}
            </button>
          ))}
        </div>
        {(demo ? chat : p.chat || []).map(({ question, answer }, i) => (
          <section className="stack" key={i}>
            <b>{question}</b>
            <p className="whitespace-pre-line">{answer.text}</p>
            <div className="row flex-wrap">
              {answer.sources.map((n, i) => (
                <button key={i} onClick={() => inspect(n)}>
                  {n.file}:{n.line}
                </button>
              ))}
            </div>
          </section>
        ))}
        <form
          className="row"
          onSubmit={(e) => {
            e.preventDefault();
            ask(question);
          }}
        >
          <input
            className="flex-1"
            required
            maxLength={600}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask a question…"
          />
          <button className="primary" disabled={busy}>
            {busy ? "Searching…" : "Ask"} <ArrowRight />
          </button>
        </form>
      </div>
    );
  if (page === 8) {
    const authors = Array.from(
      new Set(r.events.map((e) => e.author).filter((a) => a !== "Release")),
    );
    return (
      <>
        <div className="panel stack">
          <h2>Repository snapshot</h2>
          <p>{r.description}</p>
          <p>
            {r.files} files · {r.stars} stars · {r.forks} forks ·{" "}
            {r.restricted ? "Private" : "Public"}
          </p>
          <p>
            {demo
              ? "Sample data"
              : Object.keys(r.sampled).length +
                " files sampled · " +
                r.nodes.length +
                " findings · " +
                r.sha.slice(0, 9)}{" "}
            {r.truncated && " · Partial coverage"}
          </p>
          {Object.entries(r.languages).map(([k, v]) => (
            <div key={k} className="row">
              {k}
              <progress
                className="ml-auto"
                value={v}
                max={Object.values(r.languages).reduce((a, b) => a + b, 0)}
              />
              {v.toLocaleString()} {demo ? "%" : "bytes"}
            </div>
          ))}
        </div>
        <Observatory r={r} inspect={inspect} />
        <div className="panel stack">
          <h2>Contributors in recent commits</h2>
          {authors.map((a) => (
            <div key={a} className="row">
              <progress
                max={r.events.length}
                value={r.events.filter((e) => e.author === a).length}
              />
              {a} · {r.events.filter((e) => e.author === a).length}
            </div>
          ))}
        </div>
      </>
    );
  }
  if (page === 9)
    return (
      <>
        <section className="panel stack">
          <h2>Commits and releases</h2>
          {r.events.map((e, i) => (
            <div key={i}>
              <a href={e.url || undefined} target="_blank" rel="noreferrer">
                {e.message}
              </a>
              <p>
                {e.author} · {e.date}
              </p>
            </div>
          ))}
        </section>
        {!!p.history?.length && (
          <section className="panel stack">
            <h2>Snapshots</h2>
            {p.history.map((s) => (
              <div key={s.created} className="stack">
                {s.sha.slice(0, 8)} · {s.files} files ·{" "}
                {new Date(s.created).toLocaleString()}
                {s.changed && (
                  <details>
                    <summary>
                      Sample changes · {s.changed.length} new or changed files ·{" "}
                      {s.absent?.length} no longer sampled
                    </summary>
                    <p>
                      These differences reflect sampled files and inferred
                      findings. Up to 50 additions and removals are listed.
                    </p>
                    {s.changed.map((v) => (
                      <p key={v}>Changed · {v}</p>
                    ))}
                    {s.absent?.map((v) => (
                      <p key={v}>Absent · {v}</p>
                    ))}
                    {s.added?.map((v) => (
                      <p key={v}>+ {v}</p>
                    ))}
                    {s.removed?.map((v) => (
                      <p key={v}>− {v}</p>
                    ))}
                  </details>
                )}
              </div>
            ))}
          </section>
        )}
      </>
    );
  if (page === 10)
    return tour.length ? (
      <>
        <section className="panel stack">
          <small>
            STEP {step + 1} OF {tour.length} · {tour[step].kind}
          </small>
          <h1>{tour[step].name}</h1>
          <p>{tour[step].detail}</p>
          <button onClick={() => inspect(tour[step])}>Inspect evidence</button>
          <div className="row">
            <button
              disabled={step === 0}
              className="btn"
              onClick={() => setStep(step - 1)}
            >
              <ChevronLeft />
              Back
            </button>
            <button
              className="primary"
              onClick={() => setStep((step + 1) % tour.length)}
            >
              {step === tour.length - 1 ? "Restart" : "Next"}
              <ChevronRight />
            </button>
          </div>
        </section>
        <section className="panel stack">
          <h2>Edit walkthrough</h2>
          {tour.map((n, i) => (
            <div className="row" key={i}>
              <button onClick={() => setStep(i)}>
                {i + 1}. {n.name}
              </button>
              {tour.length > 1 && (
                <button
                  aria-label="Remove step"
                  className="ml-auto"
                  onClick={() => {
                    setSteps(
                      tour.filter((_, k) => k !== i).map((n) => n.id || n.name),
                    );
                    setStep(0);
                  }}
                >
                  <Trash2 />
                </button>
              )}
            </div>
          ))}
          {tour.length < 30 && (
            <select
              aria-label="Add step"
              value=""
              onChange={(e) => setSteps([...steps, e.target.value])}
            >
              <option value="" disabled>
                Add a step
              </option>
              {nodes
                .filter(
                  (n) => n.kind !== "Review" && !steps.includes(n.id || n.name),
                )
                .map((n, i) => (
                  <option key={i} value={n.id || n.name}>
                    {n.name} · {n.file}
                  </option>
                ))}
            </select>
          )}
          {demo ? (
            <small>Demo edits last until you leave this page.</small>
          ) : (
            <button
              className="primary"
              disabled={
                busy || JSON.stringify(p.tour) === JSON.stringify(steps)
              }
              onClick={() => task(() => save("/tour", "PUT", { steps }))}
            >
              {JSON.stringify(p.tour) === JSON.stringify(steps)
                ? "Saved"
                : "Save walkthrough"}
            </button>
          )}
        </section>
      </>
    ) : (
      <p>No walkthrough steps available.</p>
    );
  if (page === 11)
    return <Publishing {...{ p, r, busy, task, save, startImport }} />;
  const map = page === 2 || page === 6;
  return (
    <>
      <div className="row flex-wrap">
        <input
          placeholder="Filter findings…"
          value={query}
          onChange={(e) => {
            setOffset(0);
            setQuery(e.target.value);
          }}
        />
        {map && (
          <select
            aria-label="Category"
            value={kind}
            onChange={(e) => {
              setOffset(0);
              setKind(e.target.value);
            }}
          >
            <option value="">All categories</option>
            {Array.from(new Set(nodes.map((n) => n.kind))).map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        )}
        <small>{items.length} results</small>
        {page === 2 && webgl && (
          <button
            className="btn ml-auto"
            onClick={() => setMode(mode === "3D" ? "2D" : "3D")}
          >
            Switch to {mode === "3D" ? "2D" : "3D"}
          </button>
        )}
      </div>
      {!items.length ? (
        <p>No matching evidence in this snapshot.</p>
      ) : (
        <>
          {map && (
            <>
              <div className="panel !p-0 overflow-hidden h-[54vh]">
                {mode === "3D" ? (
                  <Universe
                    name={title(p)}
                    items={items.slice(offset, offset + 30)}
                    inspect={inspect}
                  />
                ) : (
                  <Diagram
                    key={kind + query + offset}
                    name={title(p)}
                    items={items.slice(offset, offset + 30)}
                    inspect={inspect}
                  />
                )}
              </div>
              <div className="row">
                <button
                  className="btn"
                  disabled={offset === 0}
                  onClick={() => setOffset(offset - 30)}
                >
                  Previous
                </button>
                <small>
                  {offset + 1}–{Math.min(offset + 30, items.length)} of{" "}
                  {items.length} · Select a node to inspect evidence.
                </small>
                <button
                  className="btn"
                  disabled={items.length <= offset + 30}
                  onClick={() => setOffset(offset + 30)}
                >
                  Next
                </button>
              </div>
            </>
          )}
          {page === 6 && <Impact nodes={nodes} inspect={inspect} />}
          <div className="cards">
            {items.slice(0, limit).map((n, i) => (
              <button
                key={i}
                className="panel stack text-left !items-start hover:border-violet-500"
                onClick={() => inspect(n)}
              >
                <small>
                  {n.kind} · {n.confidence}
                </small>
                <h2>{n.name}</h2>
                <p>{n.detail}</p>
                <small>
                  {n.file}:{n.line}
                </small>
              </button>
            ))}
          </div>
          {items.length > limit && (
            <button className="btn" onClick={() => more(limit + 36)}>
              Show more
            </button>
          )}
        </>
      )}
    </>
  );
}
