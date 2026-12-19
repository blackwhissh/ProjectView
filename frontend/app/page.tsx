"use client";
import { useEffect, useState, useRef } from "react";
import { motion, MotionConfig } from "framer-motion";
import {
  LayoutDashboard,
  FolderGit2,
  Orbit,
  Layers3,
  Users,
  Route,
  Network,
  Sparkles,
  ChartNoAxesColumn,
  History,
  Clapperboard,
  Globe,
  Settings,
  Plus,
  ChevronRight,
  ChevronsUpDown,
  GitBranch,
  RefreshCw,
  Search,
  X,
  Menu,
  Box,
  ArrowRight,
  ArrowUpRight,
  CodeXml,
  GitCommitHorizontal,
  Braces,
  FileCode2,
  LogIn,
  PanelLeft,
  Check,
  CircleAlert,
} from "lucide-react";
import {
  demo,
  api,
  Session,
  Row,
  Project,
  Report,
  Finding,
  title,
  groups,
  colors,
} from "./data";
import { trace } from "./relations";
import Galaxy from "./Galaxy";
import Views from "./Views";
import { Compare } from "./Insights";

const nav = [
  "Overview",
  "Projects",
  "Project Universe",
  "Feature Explorer",
  "User Explorer",
  "Use Case Studio",
  "Architecture Lab",
  "AI Assistant",
  "Analytics",
  "Timeline",
  "Demo Studio",
  "Publishing",
  "Settings",
];
const icons = [
  LayoutDashboard,
  FolderGit2,
  Orbit,
  Layers3,
  Users,
  Route,
  Network,
  Sparkles,
  ChartNoAxesColumn,
  History,
  Clapperboard,
  Globe,
  Settings,
];
const initial = {
  csrf: "",
  user: "",
  name: "",
  github: false,
  connected: false,
};
export default function App() {
  const [session, setSession] = useState<Session>(initial),
    [p, setP] = useState(demo),
    [list, setList] = useState<Row[]>([]),
    [page, setPage] = useState(0),
    [filter, setFilter] = useState(""),
    [modal, setModal] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [search, setSearch] = useState(""),
    [collection, setCollection] = useState(""),
    [repos, setRepos] = useState<string[]>([]),
    [collapsed, collapse] = useState(false),
    [mobile, setMobile] = useState(false),
    [selected, select] = useState<Finding>(),
    [offline, setOffline] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const r = p.report,
    isDemo = p.id === "demo";
  function go(n: number, f = "") {
    setPage(n);
    setFilter(f);
    setMobile(false);
    setModal("");
    setError("");
    window.scrollTo(0, 0);
  }
  function popup(s: string) {
    setError("");
    setSearch("");
    setModal(s);
    setMobile(false);
  }
  function inspect(n: Finding) {
    select(n);
    popup("Evidence");
  }
  async function task(fn: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await fn();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function refresh(id: string) {
    const data = id === "demo" ? demo : await api("/projects/" + id);
    setP(data);
    localStorage.setItem("active", id);
  }
  async function choose(id: string) {
    await refresh(id);
    go(0);
  }
  async function boot(restore = false) {
    const me: Session = await api("/auth/me");
    setSession(me);
    setOffline(false);
    if (me.user) {
      const rows: Row[] = await api("/projects");
      setList(rows);
      let active = localStorage.getItem("active");
      if (restore && rows.length)
        await refresh(rows.some((x) => x.id === active) ? active! : rows[0].id);
      if (me.connected) {
        try {
          setRepos(await api("/github/repositories"));
        } catch {
          setRepos([]);
          setError(
            "Could not load GitHub installations. Reconnect in Settings.",
          );
        }
      }
    } else {
      setCollection("");
      setList([]);
      setRepos([]);
      setP(demo);
    }
  }
  useEffect(() => {
    boot(true)
      .then(() => {
        if (location.search.includes("import=1")) {
          popup("Import project");
          history.replaceState(null, "", "/");
        }
      })
      .catch(() => setOffline(true));
    function key(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        popup("Search");
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  useEffect(() => {
    if (modal) dialog.current?.showModal();
    else dialog.current?.close();
  }, [modal]);
  useEffect(() => {
    if (p.id === "demo" || p.version === undefined) return;
    let active = true;
    const timer = setInterval(
      async () => {
        try {
          if (document.hidden) return;
          const state = await api("/projects/" + p.id + "/analysis-status");
          if (
            active &&
            (state.version !== p.version || Boolean(p.locked) !== state.locked)
          ) {
            const data = await api("/projects/" + p.id);
            if (!active) return;
            if (data.locked) {
              setModal("");
              select(undefined);
            }
            setP(data);
            setList(await api("/projects"));
          }
        } catch {
          if (active && p.report?.restricted) {
            setModal("");
            select(undefined);
            setP(demo);
          }
          if (active) setError("Unable to refresh analysis status");
        }
      },
      p.status === "Indexing" ? 1800 : 30000,
    );
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [p.id, p.status, p.version]);
  useEffect(() => {
    if (
      !session.connected ||
      p.locked ||
      p.status !== "Updates available" ||
      !p.report?.restricted ||
      localStorage.getItem("auto-sync:" + p.id) !== "yes"
    )
      return;
    const id = p.id;
    let active = true;
    const timer = setTimeout(() => {
      if (active)
        task(async () => {
          await api("/projects/" + id + "/analyze", session.csrf, "POST");
          if (active) await refresh(id);
        });
    }, 1000);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [
    p.id,
    p.status,
    p.locked,
    p.report?.restricted,
    session.connected,
    session.csrf,
  ]);
  const change = (path: string, method = "POST", data?: unknown) =>
    api(path, session.csrf, method, data);
  async function save(suffix: string, method: string, data?: unknown) {
    await change("/projects/" + p.id + suffix, method, data);
    await refresh(p.id);
  }
  function startImport() {
    popup(session.user ? "Import project" : "Create account");
  }
  const projectList = (
    <div className="stack">
      {list.some((row) => row.collection) && (
        <select
          aria-label="Collection"
          value={collection}
          onChange={(e) => setCollection(e.target.value)}
        >
          <option value="">All collections</option>
          {Array.from(
            new Set(list.map((r) => r.collection).filter(Boolean)),
          ).map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      )}
      {[...list, demo]
        .filter((item) => !collection || item.collection === collection)
        .map((item) => (
          <button
            key={item.id}
            className="item"
            onClick={() => task(() => choose(item.id))}
          >
            <Box />
            {item.repo}{" "}
            {item.collection && (
              <span className="badge">{item.collection}</span>
            )}
            <small className="ml-auto">
              {item.id === "demo" ? "Demo" : item.status}
            </small>
            {item.id === p.id ? <Check /> : <ChevronRight />}
          </button>
        ))}
      <button className="primary" onClick={startImport}>
        <Plus />
        Import project
      </button>
    </div>
  );
  const status = (
    <div role="alert" className="notice row">
      <CircleAlert />
      {error}
      <button className="ml-auto" onClick={() => setError("")}>
        <X />
      </button>
    </div>
  );
  const github = session.github ? (
    <a className="btn text-center" href="/api/v1/github/connect">
      Continue with GitHub
    </a>
  ) : (
    <small>
      GitHub sign-in needs GitHub App credentials. Public imports work with
      email sign-in.
    </small>
  );
  return (
    <MotionConfig reducedMotion="user">
      <div
        className={
          "shell " + (collapsed ? "collapsed " : "") + (mobile ? "mobile" : "")
        }
      >
        {mobile && (
          <button
            aria-label="Close menu"
            className="shade"
            onClick={() => setMobile(false)}
          />
        )}
        <aside>
          <button className="brand" onClick={() => go(0)}>
            <span className="logo" />
            <b>Project Universe</b>
          </button>
          <button
            className="switch"
            title="Switch project"
            onClick={() => popup("Projects")}
          >
            <span className="cube">
              <Box />
            </span>
            <b>{title(p)}</b>
            <ChevronsUpDown className="ml-auto" />
          </button>
          <nav>
            {nav.map((label, i) => {
              const Icon = icons[i];
              return (
                <div key={i}>
                  {[0, 2, 8, 10].includes(i) && (
                    <h4>
                      {
                        {
                          0: "Workspace",
                          2: "Explore",
                          8: "Insights",
                          10: "Studio",
                        }[i]
                      }
                    </h4>
                  )}
                  <button
                    title={label}
                    className={page === i ? "active" : ""}
                    onClick={() => go(i)}
                  >
                    <Icon />
                    <span>{label}</span>
                  </button>
                </div>
              );
            })}
          </nav>
          <button
            className="account"
            onClick={() => (session.user ? go(12) : popup("Sign in"))}
          >
            <span className="avatar">
              {session.name?.slice(0, 2).toUpperCase() || "GU"}
            </span>
            <div>
              <b>{session.name || "Guest user"}</b>
              <small>{session.user ? "Account settings" : "Sign in"}</small>
            </div>
            {session.user ? (
              <ChevronRight className="ml-auto" />
            ) : (
              <LogIn className="ml-auto" />
            )}
          </button>
        </aside>
        <section className="workspace">
          <header>
            <button
              aria-label="Toggle sidebar"
              className="desktop"
              onClick={() => collapse(!collapsed)}
            >
              <PanelLeft />
            </button>
            <button
              className="hamburger"
              aria-label="Menu"
              onClick={() => setMobile(true)}
            >
              <Menu />
            </button>
            <span className="crumb">
              Workspace <ChevronRight />
            </span>
            <strong>{nav[page]}</strong>
            <button className="search ml-auto" onClick={() => popup("Search")}>
              <Search />
              <span>Search project...</span>
              <kbd>Ctrl K</kbd>
            </button>
            <button className="primary" onClick={startImport}>
              <Plus />
              Import<span> project</span>
            </button>
          </header>
          <main>
            {error && !modal && status}
            {offline && (
              <button className="notice" onClick={() => task(() => boot(true))}>
                Service unavailable · Retry connection
              </button>
            )}
            <motion.div
              key={page + p.id}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="stack"
            >
              <div className="heading row">
                <div className="min-w-0">
                  <div className="row">
                    <h1>{page === 0 ? title(p) : nav[page]}</h1>
                    {isDemo && page !== 12 && (
                      <span className="badge">Demo</span>
                    )}
                  </div>
                  <div className="meta row">
                    {page === 0 ? (
                      <>
                        <FolderGit2 />
                        {p.repo}
                        <i />
                        <GitBranch />
                        {r?.branch || "…"}
                        <i className="desktop" />
                        <span className="row sampleStatus">
                          <span
                            className={
                              "dot " + (p.status === "Ready" ? "" : "pending")
                            }
                          />
                          {isDemo ? "Sample data" : p.status}
                        </span>
                      </>
                    ) : (
                      title(p)
                    )}
                  </div>
                </div>
                {page === 0 && (
                  <div className="row actions">
                    {!isDemo && (
                      <button
                        className="btn"
                        disabled={busy || p.status === "Indexing"}
                        onClick={() => task(() => save("/analyze", "POST"))}
                      >
                        <RefreshCw />
                        Sync
                      </button>
                    )}
                    <button className="btn ask" onClick={() => go(7)}>
                      <Sparkles />
                      Ask AI
                    </button>
                  </div>
                )}
              </div>
              {page === 1 ? (
                <>
                  {projectList}
                  <Compare list={list} csrf={session.csrf} />
                </>
              ) : page === 12 ? (
                <section className="panel stack">
                  <h2>Account</h2>
                  {session.user ? (
                    <>
                      <p>{session.user}</p>
                      {p.report?.restricted && session.connected && (
                        <label className="row">
                          <input
                            type="checkbox"
                            defaultChecked={
                              localStorage.getItem("auto-sync:" + p.id) ===
                              "yes"
                            }
                            onChange={(e) =>
                              localStorage.setItem(
                                "auto-sync:" + p.id,
                                e.target.checked ? "yes" : "no",
                              )
                            }
                          />
                          Sync private pushes while this project is open on this
                          device
                        </label>
                      )}
                      {!isDemo && (
                        <form
                          className="row"
                          onSubmit={(e) => {
                            e.preventDefault();
                            const name = new FormData(e.currentTarget).get(
                              "collection",
                            );
                            task(async () => {
                              await save("/collection", "PUT", { name });
                              setCollection("");
                              setList(await api("/projects"));
                              go(1);
                            });
                          }}
                        >
                          <input
                            name="collection"
                            aria-label="Project collection"
                            maxLength={48}
                            defaultValue={p.collection || ""}
                            placeholder="Project collection"
                          />
                          <button className="btn">Save collection</button>
                        </form>
                      )}
                      <form
                        className="row"
                        onSubmit={(e) => {
                          e.preventDefault();
                          let name = new FormData(e.currentTarget).get("name");
                          task(async () => {
                            await change("/auth/me", "PATCH", { name });
                            await boot();
                          });
                        }}
                      >
                        <input
                          aria-label="Display name"
                          name="name"
                          required
                          maxLength={60}
                          defaultValue={session.name}
                        />
                        <button className="btn">Save name</button>
                      </form>
                      {session.connected ? (
                        <button
                          className="btn"
                          onClick={() =>
                            task(async () => {
                              await change("/github/disconnect");
                              setRepos([]);
                              await boot();
                              await refresh(p.id);
                            })
                          }
                        >
                          Disconnect GitHub session
                        </button>
                      ) : (
                        github
                      )}
                      <button
                        className="btn"
                        onClick={() =>
                          task(async () => {
                            let all = await Promise.all(
                              list.map((item) => api("/projects/" + item.id)),
                            );
                            let link = document.createElement("a");
                            link.download = "projects.json";
                            link.href = URL.createObjectURL(
                              new Blob([JSON.stringify(all)]),
                            );
                            link.click();
                            URL.revokeObjectURL(link.href);
                          })
                        }
                      >
                        Export projects
                      </button>
                      <button
                        className="btn"
                        onClick={() =>
                          task(async () => {
                            await change("/auth/logout");
                            await boot();
                            go(0);
                          })
                        }
                      >
                        Sign out
                      </button>
                      {!isDemo && (
                        <button
                          className="danger"
                          onClick={() => {
                            if (
                              confirm(
                                "Remove " + p.repo + " and all snapshots?",
                              )
                            )
                              task(async () => {
                                await change("/projects/" + p.id, "DELETE");
                                await boot();
                                await choose("demo");
                              });
                          }}
                        >
                          Remove {p.repo}
                        </button>
                      )}
                      <button
                        className="danger"
                        onClick={() => {
                          if (
                            confirm(
                              "Permanently delete your account and every project?",
                            )
                          )
                            task(async () => {
                              await change("/auth/me", "DELETE");
                              await boot();
                              go(0);
                            });
                        }}
                      >
                        Delete account
                      </button>
                    </>
                  ) : (
                    <button
                      className="primary"
                      onClick={() => popup("Sign in")}
                    >
                      Sign in
                    </button>
                  )}
                </section>
              ) : !r ? (
                <section className="panel stack">
                  <h2>{p.locked ? "GitHub access required" : p.status}</h2>
                  {p.locked && github}
                  <p>
                    {p.status === "Indexing"
                      ? "Reading the repository and mapping source evidence…"
                      : "Check repository access and select Sync to retry."}
                  </p>
                  {p.status === "Indexing" && <progress />}
                </section>
              ) : page === 0 ? (
                <>
                  {!isDemo && (
                    <section className="stack !gap-2">
                      <p>
                        {r.description || "No repository description provided."}
                      </p>
                      <small>
                        {r.restricted ? "Private" : "Public"} ·{" "}
                        {Object.keys(r.sampled).length} files analyzed ·{" "}
                        {r.sha.slice(0, 8)}{" "}
                        {r.truncated && " · Partial coverage"}
                      </small>
                      {r.nodes
                        .filter(
                          (n) =>
                            n.kind === "Summary" || n.kind === "Architecture",
                        )
                        .map((n, i) => (
                          <button
                            key={i}
                            className="item"
                            onClick={() => inspect(n)}
                          >
                            <Sparkles />
                            <div>
                              <small>
                                {n.confidence} · {n.kind}
                              </small>
                              <p>{n.detail}</p>
                            </div>
                          </button>
                        ))}
                    </section>
                  )}
                  <Galaxy name={title(p)} report={r} open={(f) => go(2, f)} />
                  <Overview r={r} go={go} />
                </>
              ) : (
                <Views
                  key={page + filter}
                  {...{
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
                  }}
                />
              )}
            </motion.div>
          </main>
        </section>
        <dialog ref={dialog} onCancel={() => setModal("")}>
          <div className="row mb-5">
            <h2>{modal}</h2>
            <button
              aria-label="Close"
              className="ml-auto"
              onClick={() => setModal("")}
            >
              <X />
            </button>
          </div>
          {error && status}
          {modal === "Projects" ? (
            projectList
          ) : modal === "Search" ? (
            <div className="stack">
              <input
                autoFocus
                placeholder="Search pages and findings"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {nav.map(
                (n, i) =>
                  n.toLowerCase().includes(search.toLowerCase()) && (
                    <button key={i} onClick={() => go(i)}>
                      {n}
                    </button>
                  ),
              )}
              {r?.nodes
                .filter((n) =>
                  n.name.toLowerCase().includes(search.toLowerCase()),
                )
                .slice(0, 20)
                .map((n, i) => (
                  <button key={i} onClick={() => inspect(n)}>
                    {n.name}
                    <small>{n.kind}</small>
                  </button>
                ))}
            </div>
          ) : modal === "Evidence" && selected ? (
            <div className="stack">
              <small>
                {selected.kind} · {selected.confidence}
              </small>
              <h2>{selected.name}</h2>
              <p>{selected.detail}</p>
              <code>
                {selected.file} · L{selected.line} · {r?.sha.slice(0, 8)}
              </code>
              {!isDemo && (
                <a
                  target="_blank"
                  rel="noreferrer"
                  href={
                    "https://github.com/" +
                    p.repo +
                    "/blob/" +
                    r?.sha +
                    "/" +
                    selected.file.split("/").map(encodeURIComponent).join("/") +
                    "#L" +
                    selected.line
                  }
                >
                  View on GitHub ↗
                </a>
              )}
              {selected.kind === "Feature" && <h2>Feature X-Ray</h2>}
              {trace(r?.nodes || [], selected).map((n, i) => (
                <button className="item" key={i} onClick={() => inspect(n)}>
                  {n.name}
                  <small>{n.kind}</small>
                </button>
              ))}
            </div>
          ) : modal === "Import project" ? (
            <form
              key={modal}
              className="stack"
              onSubmit={(e) => {
                e.preventDefault();
                let repo = search
                  .trim()
                  .replace(/^https:\/\/github.com\//, "")
                  .replace(/\/$/, "")
                  .replace(/\.git$/, "");
                task(async () => {
                  let { id } = await change("/projects/import", "POST", {
                    repo,
                  });
                  setList(await api("/projects"));
                  await choose(id);
                });
              }}
            >
              <p>
                Enter a GitHub URL or owner/repository. Authorized private
                imports require a connected GitHub App.
              </p>
              <input
                required
                aria-label="Repository"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="owner/repository"
              />
              {repos
                .filter((repo) => repo.includes(search))
                .slice(0, 12)
                .map((repo) => (
                  <button
                    key={repo}
                    type="button"
                    onClick={() => setSearch(repo)}
                  >
                    {repo}
                  </button>
                ))}
              <button className="primary" disabled={busy}>
                Import and analyze <ArrowRight />
              </button>
              {session.slug && (
                <a
                  target="_blank"
                  rel="noreferrer"
                  href={
                    "https://github.com/apps/" +
                    encodeURIComponent(session.slug) +
                    "/installations/new"
                  }
                >
                  Manage GitHub App installations ↗
                </a>
              )}
              {!session.connected && github}
            </form>
          ) : modal === "Sign in" || modal === "Create account" ? (
            <form
              key={modal}
              className="stack"
              onSubmit={(e) => {
                e.preventDefault();
                let data = Object.fromEntries(new FormData(e.currentTarget));
                task(async () => {
                  await change(
                    "/auth/" + (modal === "Sign in" ? "login" : "register"),
                    "POST",
                    data,
                  );
                  await boot(true);
                  go(0);
                  if (modal === "Create account") popup("Import project");
                });
              }}
            >
              <p>
                Sign in to import repositories and save your project workspace.
              </p>
              <input type="email" placeholder="Email" name="email" required />
              <input
                type="password"
                minLength={10}
                maxLength={64}
                placeholder="Password (10+ characters)"
                name="password"
                required
              />
              <button className="primary" disabled={busy}>
                {modal}
                <ArrowRight />
              </button>
              {github}
              <button
                type="button"
                onClick={() =>
                  popup(modal === "Sign in" ? "Create account" : "Sign in")
                }
              >
                {modal === "Sign in"
                  ? "Create account"
                  : "Already registered? Sign in"}
              </button>
            </form>
          ) : null}
        </dialog>
      </div>
    </MotionConfig>
  );
}
function Overview({ r, go }: { r: Report; go: (n: number) => void }) {
  const langs = Object.entries(r.languages).sort((a, b) => b[1] - a[1]),
    total = langs.reduce((s, [, v]) => s + v, 0);
  return (
    <>
      <div className="stats">
        {["Features", "Personas", "Use Cases", "Source files"].map(
          (label, i) => {
            let Icon = [Layers3, Users, Route, FileCode2][i];
            return (
              <button
                key={label}
                className="panel"
                onClick={() => go([3, 4, 5, 8][i])}
              >
                <span
                  className="tile"
                  style={{
                    color: [colors[0], colors[1], colors[3], colors[2]][i],
                  }}
                >
                  <Icon />
                </span>
                <div>
                  <p>{label}</p>
                  <b>
                    {i === 3
                      ? r.files
                      : r.nodes.filter((n) => n.kind === groups[i]).length}
                  </b>
                </div>
                <ChevronRight className="ml-auto" />
              </button>
            );
          },
        )}
      </div>
      <div className="split">
        <section className="panel">
          <div className="row">
            <CodeXml className="accent" />
            <h2>Languages</h2>
            <button className="ml-auto" onClick={() => go(8)}>
              Analytics <ArrowUpRight />
            </button>
          </div>
          <div className="bar">
            {langs.map(([name, v], i) => (
              <span
                key={name}
                style={{
                  width: (v / total) * 100 + "%",
                  background: colors[i % 6],
                }}
              />
            ))}
          </div>
          {langs.length === 0 && <p>No language data reported.</p>}
          <div className="legend">
            {langs.slice(0, 6).map(([name, v], i) => (
              <div className="row" key={name}>
                <span className="dot" style={{ background: colors[i % 6] }} />
                {name}
                <small>{Math.round((v / total) * 100)}%</small>
              </div>
            ))}
          </div>
        </section>
        <section className="panel">
          <div className="row">
            <History className="accent" />
            <h2>Recent activity</h2>
            <button className="ml-auto" onClick={() => go(9)}>
              View all <ArrowUpRight />
            </button>
          </div>
          {r.events.slice(0, 3).map((e, i) => (
            <div key={i} className="event row">
              <GitCommitHorizontal />
              <span>{e.message}</span>
              <small className="ml-auto">
                {e.url ? e.date.slice(0, 10) : e.date}
              </small>
            </div>
          ))}
        </section>
      </div>
    </>
  );
}
