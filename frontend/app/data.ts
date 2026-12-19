export type Finding = {
  id?: string;
  kind: string;
  name: string;
  detail: string;
  file: string;
  line: number;
  parent: string;
  confidence: string;
};
export type EventItem = {
  message: string;
  date: string;
  url: string;
  author: string;
};
export type Answer = { text: string; sources: Finding[] };
export type Report = {
  description: string;
  sha: string;
  branch: string;
  restricted: boolean;
  stars: number;
  forks: number;
  languages: Record<string, number>;
  files: number;
  truncated: boolean;
  sampled: Record<string, string>;
  nodes: Finding[];
  events: EventItem[];
};
export type Row = {
  id: string;
  repo: string;
  status: string;
  collection?: string;
};
export type Project = Row & {
  report?: Report;
  tour?: string[];
  published?: boolean;
  locked?: boolean;
  slug?: string;
  version?: number;
  publication?: {
    theme: string;
    description: string;
    languages: Record<string, number>;
    highlights: unknown[];
  };
  chat?: { question: string; answer: Answer }[];
  history?: {
    created: number;
    sha: string;
    files: number;
    changed?: string[];
    absent?: string[];
    added?: string[];
    removed?: string[];
  }[];
};
export type Session = {
  csrf: string;
  user: string;
  name: string;
  connected: boolean;
  github: boolean;
  slug?: string;
};
export const demo: Project = {
  id: "demo",
  repo: "nova-labs/nova-commerce",
  status: "Ready",
  report: {
    description:
      "A storefront for browsing products, checking out and managing orders.",
    sha: "b8cf621",
    branch: "main",
    restricted: false,
    stars: 1248,
    forks: 164,
    files: 842,
    truncated: false,
    sampled: {},
    languages: { TypeScript: 58, Python: 22, JavaScript: 12, CSS: 5, Other: 3 },
    events: [
      "Add Stripe checkout flow",
      "Improve product search ranking",
      "Update inventory service",
      "Release v2.4.0",
      "Add order history filters",
      "Refresh product detail layout",
    ].map((message, i) => ({
      message,
      date: [
        "2h ago",
        "5h ago",
        "Yesterday",
        "2 days ago",
        "3 days ago",
        "4 days ago",
      ][i],
      author: [
        "Maya Chen",
        "Alex Morgan",
        "Eli Park",
        "Release",
        "Maya Chen",
        "Alex Morgan",
      ][i],
      url: "",
    })),
    nodes: [
      [
        "Component",
        "Storefront",
        "Displays products and manages the shopping bag.",
        "",
      ],
      [
        "Component",
        "Order service",
        "Stores purchases and returns order history.",
        "",
      ],
      [
        "Component",
        "Inventory service",
        "Checks stock before confirming a purchase.",
        "",
      ],
      [
        "Component",
        "Identity service",
        "Signs shoppers in to their accounts.",
        "",
      ],
      [
        "API",
        "POST /checkout",
        "Creates a checkout session for the current bag.",
        "Order service",
      ],
      [
        "API",
        "GET /products",
        "Returns matching items in the product catalog.",
        "Storefront",
      ],
      [
        "API",
        "GET /stock",
        "Reports available quantities by SKU.",
        "Inventory service",
      ],
      [
        "API",
        "POST /login",
        "Verifies credentials and starts a shopper session.",
        "Identity service",
      ],
      [
        "Database",
        "Orders",
        "Stores order lines and payment state.",
        "Order service",
      ],
      [
        "Dependency",
        "Stripe",
        "Processes card payments through hosted checkout.",
        "POST /checkout",
      ],
      ["Dependency", "Redis", "Caches available stock.", "Inventory service"],
      [
        "Dependency",
        "PostgreSQL",
        "Stores customer and order records.",
        "Order service",
      ],
      [
        "Dependency",
        "Next.js",
        "Renders the storefront and product pages.",
        "Storefront",
      ],
      [
        "Feature",
        "Product search",
        "Find products by name, category and price.",
        "GET /products",
      ],
      [
        "Feature",
        "Secure checkout",
        "Review the shopping bag and pay through Stripe.",
        "POST /checkout",
      ],
      [
        "Feature",
        "Inventory tracking",
        "See which products are in stock before checkout.",
        "GET /stock",
      ],
      [
        "Feature",
        "Account access",
        "Sign in to see saved details and past purchases.",
        "POST /login",
      ],
      [
        "Feature",
        "Order history",
        "Review previous orders and payment status.",
        "Order service",
      ],
      [
        "Persona",
        "Shopper",
        "Wants to quickly find an item, pay and track a purchase.",
        "Secure checkout",
      ],
      [
        "Persona",
        "Store manager",
        "Keeps the catalog current and monitors stock.",
        "Inventory tracking",
      ],
      [
        "Use case",
        "Place an order",
        "Search the catalog → Add an item to the bag → Confirm shipping → Pay through Stripe.",
        "Shopper",
      ],
      [
        "Use case",
        "Restock an item",
        "Open inventory → Filter low stock → Choose a SKU → Record new quantity.",
        "Store manager",
      ],
      [
        "Use case",
        "Review purchases",
        "Sign in → Open order history → Select a receipt.",
        "Shopper",
      ],
    ].map(([kind, name, detail, parent], i) => ({
      kind,
      name,
      detail,
      parent,
      file: "src/" + kind.toLowerCase() + "/" + i + ".ts",
      line: 12 + i,
      confidence: "Demo",
    })),
  },
};
export const groups = [
  "Feature",
  "Persona",
  "Use case",
  "Component",
  "API",
  "Dependency",
];
export const labels = [
  "Features",
  "Personas",
  "Use Cases",
  "Architecture",
  "APIs",
  "Dependencies",
];
export const colors = [
  "#aa79ff",
  "#58a5ff",
  "#ffb467",
  "#45e0bd",
  "#56d9ff",
  "#f080c1",
];
export function title(p: Project) {
  return p.id === "demo" ? "Nova Commerce" : p.repo.split("/")[1];
}
export async function api(
  path: string,
  csrf = "",
  method = "GET",
  body?: unknown,
) {
  let r = await fetch("/api/v1" + path, {
    method,
    headers: { "Content-Type": "application/json", "X-CSRF-TOKEN": csrf },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  let data = await r.json().catch(() => null);
  if (!r.ok)
    throw Error(data?.error || "Service unavailable. Check your connection.");
  return data;
}
