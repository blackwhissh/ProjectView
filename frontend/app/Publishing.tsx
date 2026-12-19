import { Project, Report } from "./data";
import { useState } from "react";

type Props = {
  p: Project;
  r: Report;
  busy: boolean;
  task: (fn: () => Promise<void>) => Promise<void>;
  save: (path: string, method: string, data: unknown) => Promise<void>;
  startImport: () => void;
};
export default function Publishing({
  p,
  r,
  busy,
  task,
  save,
  startImport,
}: Props) {
  const [slug, setSlug] = useState(p.slug || ""),
    [theme, setTheme] = useState(p.publication?.theme || "violet"),
    [description, describe] = useState(
      p.publication?.description ?? r.description.slice(0, 480),
    ),
    [languages, showLanguages] = useState(
      !p.publication || Object.keys(p.publication.languages).length > 0,
    ),
    [includeTour, showTour] = useState(
      !p.publication || p.publication.highlights.length > 0,
    );
  const id = p.slug || p.id;
  const highlights = p.tour?.length
    ? p.tour
        .map((s) => r.nodes.find((n) => n.id === s || n.name === s))
        .filter((n) => n && n.kind !== "Review")
    : r.nodes.filter((n) => n.kind === "Feature").slice(0, 30);
  return (
    <section className="panel stack">
      <h2>Public showcase</h2>
      {p.id === "demo" ? (
        <button className="primary" onClick={startImport}>
          Import a project to publish
        </button>
      ) : r.restricted ? (
        <p>Publishing is disabled for private repositories.</p>
      ) : (
        <>
          <p>
            Review the content before sharing. Only the repository name,
            description and selected items appear on the public page. Anyone
            with the link can view them.
          </p>
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault();
              task(() =>
                save("/publish", "PUT", {
                  visible: true,
                  theme,
                  slug,
                  description,
                  languages,
                  includeTour,
                }),
              );
            }}
          >
            <label className="stack">
              Custom URL
              <input
                value={slug}
                onChange={(e) => setSlug(e.target.value.toLowerCase())}
                placeholder="Optional · project-name"
                pattern="[a-z][a-z0-9\-]{2,31}"
                title="Use 3 to 32 lowercase letters, digits or hyphens, starting with a letter."
              />
            </label>
            <small>
              {window.location.origin}/showcase/{slug || p.id}
            </small>
            <label className="stack">
              Description
              <textarea
                maxLength={480}
                rows={3}
                value={description}
                onChange={(e) => describe(e.target.value)}
              />
            </label>
            <label className="row">
              Theme
              <select
                aria-label="Theme"
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
              >
                <option>violet</option>
                <option>teal</option>
                <option>blue</option>
              </select>
            </label>
            <label className="row">
              <input
                type="checkbox"
                checked={languages}
                onChange={(e) => showLanguages(e.target.checked)}
              />
              Include language totals
            </label>
            <label className="row">
              <input
                type="checkbox"
                checked={includeTour}
                onChange={(e) => showTour(e.target.checked)}
              />
              Include saved walkthrough or first 30 features
            </label>
            {includeTour && (
              <details>
                <summary>Review {highlights.length} highlights</summary>
                {highlights.map((n, i) => (
                  <div className="my-4" key={i}>
                    <b>{n?.name}</b> · {n?.confidence}
                    <p>{n?.detail}</p>
                  </div>
                ))}
              </details>
            )}
            <button className="primary" disabled={busy || p.status !== "Ready"}>
              {p.published ? "Update showcase" : "Publish showcase"}
            </button>
          </form>
          {p.published && (
            <>
              <a href={"/showcase/" + id} target="_blank">
                Open public showcase ↗
              </a>
              <label className="stack">
                Embed this card
                <textarea
                  readOnly
                  rows={3}
                  onFocus={(e) => e.target.select()}
                  value={
                    '<iframe title="Project Universe" src="' +
                    window.location.origin +
                    "/embed/" +
                    id +
                    '" width="480" height="280" loading="lazy"></iframe>'
                  }
                />
              </label>
              <iframe
                title="Card preview"
                width="100%"
                height="280"
                src={"/embed/" + id + "?v=" + p.version}
              />
              <button
                disabled={busy}
                onClick={() =>
                  task(() => save("/publish", "PUT", { visible: false, theme }))
                }
              >
                Unpublish
              </button>
            </>
          )}
        </>
      )}
    </section>
  );
}
