import { test, expect } from "@playwright/test";
import { demo } from "../app/data";
import { randomUUID } from "node:crypto";
test("overview, evidence, walkthrough and mobile", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.stack || e.message));
  await Promise.all([
    page.waitForResponse((r) => r.url().endsWith("/auth/me")),
    page.goto("/"),
  ]);
  await page.screenshot({ path: "test-results/desktop.png" });
  await page.getByText("Explore universe").click();
  await expect(
    page.getByRole("heading", { name: "Project Universe" }),
  ).toBeVisible();
  await expect(page.locator("canvas,.react-flow__node").first()).toBeVisible();
  await page.waitForTimeout(1000);
  await page.getByTitle("Feature Explorer").click();
  await page.getByPlaceholder("Filter findings…").fill("checkout");
  await page.getByText("Secure checkout", { exact: true }).click();
  await expect(page.getByRole("dialog")).toContainText("b8cf621");
  await expect(page.getByRole("dialog")).toContainText("Feature X-Ray");
  await expect(page.getByRole("dialog")).toContainText("POST /checkout");
  await page.keyboard.press("Escape");
  await page.getByTitle("Demo Studio").click();
  await page.getByText("Next", { exact: true }).click();
  await expect(page.getByText(/STEP 2 OF/)).toBeVisible();
  await page.getByTitle("Overview", { exact: true }).click();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(600);
  await page.screenshot({ path: "test-results/mobile.png" });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  );
  await page.getByLabel("Menu", { exact: true }).click();
  await page.getByTitle("Architecture Lab").click();
  await expect(page.locator(".react-flow__node").first()).toBeVisible();
  await page.getByLabel("Change target").selectOption({ index: 1 });
  await expect(page.getByText(/potentially affected/)).toBeVisible();
  expect(errors).toEqual([]);
});
test("live public import and private workspace boundaries", async ({
  page,
  browser,
}) => {
  test.skip(!process.env.LIVE_GITHUB);
  page.on("response", async (r) => {
    if (r.status() >= 400) console.log(r.url(), r.status());
  });
  await page.goto("/");
  await page.getByText("Import project", { exact: true }).first().click();
  await page.getByPlaceholder("Email").fill(randomUUID() + "@example.com");
  await page.getByPlaceholder("Password", { exact: false }).fill(randomUUID());
  await page.getByRole("button", { name: "Create account" }).click();
  await page.getByLabel("Repository").fill("octocat/Spoon-Knife");
  await page.getByText("Import and analyze").click();
  await expect(page.locator("h1")).toHaveText("spoon-knife");
  await expect(page.locator(".meta")).toContainText("Ready", {
    timeout: 45000,
  });
  const id = await page.evaluate(() => localStorage.getItem("active"));
  await expect(page.getByText(/files analyzed/)).toBeVisible();
  await page.getByTitle("Analytics").click();
  await expect(page.getByText("Security observatory")).toBeVisible();
  await page.getByTitle("Demo Studio").click();
  await page.getByText("Save walkthrough").click();
  await expect(page.getByText("Saved", { exact: true })).toBeVisible();
  const anon = await browser.newContext();
  expect((await anon.request.get("/api/v1/projects/" + id)).status()).toBe(401);
  await page.getByTitle("AI Assistant").click();
  await page
    .getByPlaceholder("Ask a question…")
    .fill("Which components exist?");
  await page.getByText("Ask", { exact: true }).click();
  await expect(page.getByText(/Evidence search/)).toBeVisible();
  await page.getByTitle("Publishing").click();
  const slug = "live-" + randomUUID().slice(0, 8);
  await page.getByLabel("Custom URL").fill(slug);
  await page.getByLabel("Description").fill("A public demo walkthrough");
  await page.getByText("Publish showcase").click();
  await expect(
    page.getByText("Open public showcase", { exact: false }),
  ).toBeVisible();
  const card = await anon.request.get("/embed/" + slug);
  expect(card.ok()).toBe(true);
  expect(await card.text()).toContain("A public demo walkthrough");
  const og = await anon.request.get("/showcase/" + slug + "/preview");
  expect(og.headers()["content-type"]).toContain("image/png");
  expect((await og.body()).length).toBeGreaterThan(5000);
  const showcase = await anon.newPage();
  await showcase.goto("/showcase/" + id);
  await expect(showcase.locator("h1")).toHaveText("octocat/spoon-knife");
  await page.getByTitle("Publishing").click();
  await page.getByText("Unpublish", { exact: true }).click();
  await expect(page.getByText("Publish showcase")).toBeVisible();
  expect((await anon.request.get("/api/v1/public/" + id)).status()).toBe(404);
  expect((await anon.request.get("/api/v1/public/" + slug)).status()).toBe(404);
  await anon.close();
  await page.getByTitle("Settings").click();
  await page.getByLabel("Project collection").fill("Demos");
  await page.getByText("Save collection").click();
  await expect(page.getByLabel("Collection", { exact: true })).toBeVisible();
  await page.getByTitle("Settings").click();
  page.once("dialog", (d) => d.accept());
  await page.getByText("Delete account").click();
  await expect(page.locator("h1")).toHaveText("Nova Commerce");
});
test("CSRF, registration, logout, login, validation and deletion", async ({
  request,
}) => {
  const email = randomUUID() + "@example.com",
    password = randomUUID();
  const me = async () => await (await request.get("/api/v1/auth/me")).json();
  const change = async (method: string, path: string, data?: unknown) =>
    request.fetch("/api/v1/" + path, {
      method,
      headers: { "X-CSRF-TOKEN": (await me()).csrf },
      data,
    });
  expect(
    (
      await request.post("/api/v1/auth/register", { data: { email, password } })
    ).status(),
  ).toBe(403);
  expect(
    (await change("POST", "auth/register", { email, password })).ok(),
  ).toBeTruthy();
  expect((await me()).user).toBe(email);
  const responses = await Promise.all(
    Array.from({ length: 16 }, () => request.get("/api/v1/projects")),
  );
  expect(responses.every((r) => r.status() === 200)).toBe(true);
  expect(
    (
      await change("POST", "projects/import", { repo: "x".repeat(33000) })
    ).status(),
  ).toBe(413);
  expect(
    (await change("POST", "projects/import", { repo: "owner/.." })).status(),
  ).toBe(400);
  expect((await change("POST", "auth/logout")).ok()).toBeTruthy();
  expect((await me()).user).toBe("");
  expect(
    (
      await change("POST", "auth/login", { email, password: randomUUID() })
    ).status(),
  ).toBe(401);
  expect(
    (await change("POST", "auth/login", { email, password })).ok(),
  ).toBeTruthy();
  expect((await change("DELETE", "auth/me")).ok()).toBeTruthy();
  expect((await me()).user).toBe("");
});

test("comparison uses each selected report", async ({ page }) => {
  const rows = [
    { id: "one", repo: "example/shop", status: "Ready" },
    { id: "two", repo: "example/blog", status: "Ready" },
  ];
  await page.route("**/api/v1/auth/me", (route) =>
    route.fulfill({ json: { user: "tester", name: "Test" } }),
  );
  await page.route("**/api/v1/projects", (route) =>
    route.fulfill({ json: rows }),
  );
  for (const [i, row] of rows.entries()) {
    await page.route("**/api/v1/projects/" + row.id, (route) =>
      route.fulfill({
        json: {
          ...row,
          report: {
            ...demo.report,
            files: 10 + i,
            nodes: i ? [] : demo.report!.nodes,
          },
        },
      }),
    );
  }
  await page.goto("/");
  await expect(page.locator("h1")).toHaveText("shop");
  await page.getByTitle("Projects", { exact: true }).click();
  await page.getByLabel("First repository").selectOption("one");
  await page.getByLabel("Second repository").selectOption("two");
  await page.getByText("Compare", { exact: true }).click();
  await page
    .getByPlaceholder("Search evidence across both projects")
    .fill("checkout");
  await expect(page.getByText("0 matches", { exact: true })).toHaveCount(1);
  await expect(page.getByText(/11 files · 0 findings/)).toBeVisible();
});
