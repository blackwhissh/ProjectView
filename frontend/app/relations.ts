import type { Finding } from "./data";
export function owner(nodes: Finding[], n: Finding) {
  const related = nodes.filter((x) => x !== n && x.name === n.parent);
  const local = related.filter((x) => x.file === n.file);
  const exact = local.filter((x) => x.line === n.line);
  if (exact.length === 1) return exact[0];
  if (local.length === 1) return local[0];
  return n.confidence === "Demo" && related.length === 1
    ? related[0]
    : undefined;
}
export function trace(nodes: Finding[], selected: Finding) {
  const root =
    nodes.find((x) => selected.id && x.id === selected.id) || selected;
  const seen = new Set([root]);
  const ancestors: Finding[] = [];
  for (
    let current = owner(nodes, root);
    current && !seen.has(current);
    current = owner(nodes, current)
  ) {
    seen.add(current);
    ancestors.push(current);
  }
  const related = nodes.filter(
    (n) => !seen.has(n) && n.parent === root.name && owner(nodes, n) === root,
  );
  return [...ancestors, ...related].slice(0, 20);
}
