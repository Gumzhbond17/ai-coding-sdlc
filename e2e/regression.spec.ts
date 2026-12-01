import { expect, test } from "@playwright/test";
import { cartCount, purchasePanel } from "./helpers";

// Regression tests for bugs fixed after the code review, plus edge cases pinned by the seed baseline
// (.claude/skills/seed-data/SKILL.md): 20 products, product 2 has 5 left, product 6 is out of stock,
// and the "wine" category has no products.

test.describe("cart", () => {
  test("never holds more than the stock left", async ({ page }) => {
    await page.goto("/products/2");
    const panel = purchasePanel(page);
    await expect(panel.getByText("Only 5 left")).toBeVisible();

    await panel.getByRole("spinbutton", { name: "Quantity" }).fill("5");
    const add = panel.getByRole("button", { name: /Add To Cart|Added/ });
    await add.click();
    await expect(cartCount(page)).toHaveText("5");

    await add.click();
    await expect(cartCount(page)).toHaveText("5");
  });

  test("an out-of-stock product cannot be added", async ({ page }) => {
    await page.goto("/products/6");
    const panel = purchasePanel(page);
    await expect(panel.getByRole("button", { name: "Out of stock" })).toBeDisabled();
    await expect(panel.getByRole("spinbutton", { name: "Quantity" })).toBeDisabled();
    await expect(panel.getByRole("button", { name: "Notify me when it's back" })).toBeVisible();
    await expect(cartCount(page)).toHaveText("0");
  });
});

test.describe("search", () => {
  test("pager links keep a custom page size", async ({ page }) => {
    await page.goto("/search?limit=6");
    const pager = page.getByRole("navigation", { name: "Pagination" });
    await expect(pager.getByRole("link", { name: /^Page \d+$/ })).toHaveCount(4); // 20 products / 6
    await expect(page.locator(".results-grid article")).toHaveCount(6);

    await pager.getByRole("link", { name: "Page 2" }).click();
    await expect(page).toHaveURL(/\/search\?page=2&limit=6$/);
    await expect(pager.getByRole("link", { name: "Page 2" })).toHaveAttribute("aria-current", "page");
    await expect(page.locator(".results-grid article")).toHaveCount(6);
  });

  // Also guards a race: the form used to remount when categories loaded, wiping a keyword typed before that.
  test("refining keeps the featured filter and the typed keyword", async ({ page }) => {
    await page.goto("/search?featured=true");
    const refine = page.locator("form.refine");
    await refine.getByRole("searchbox", { name: "Keyword" }).fill("beer");
    await refine.getByRole("button", { name: "Search" }).click();
    await expect(page).toHaveURL(/[?&]featured=true/);
    await expect(page).toHaveURL(/[?&]q=beer/);
  });

  test("a page past the end offers a way back instead of 'no results'", async ({ page }) => {
    await page.goto("/search?q=milk&page=9");
    await expect(page.getByText("This page is past the end of the results.")).toBeVisible();
    await expect(page.getByText("No products match your search.")).toBeHidden();

    await page.getByRole("link", { name: "Go to last page" }).click();
    await expect(page).toHaveURL(/\/search\?q=milk$/);
    await expect(page.locator(".results-grid article").first()).toBeVisible();
  });

  test("an empty category says so and offers to clear filters", async ({ page }) => {
    await page.goto("/search?category=wine");
    await expect(page.getByText("No products match your search.")).toBeVisible();
    await expect(page.getByRole("link", { name: "Clear filters" })).toHaveAttribute("href", "/search");
  });
});

test.describe("routing and API", () => {
  // With cacheComponents the first request streams the shell before notFound() runs, so it answers 200
  // (a "soft 404") with noindex; later requests for the same URL answer 404. See
  // node_modules/next/dist/docs/01-app/03-api-reference/04-functions/not-found.md. Either way the page
  // must show the 404 UI and the server HTML must carry noindex. A guaranteed 404 status would need proxy.ts.
  test("an unknown product id shows the 404 page and is not indexed", async ({ page, request }) => {
    const res = await request.get("/products/9999");
    expect([200, 404]).toContain(res.status());
    expect(await res.text()).toContain('<meta name="robots" content="noindex"/>');

    await page.goto("/products/9999");
    await expect(page.getByRole("heading", { level: 2, name: "This page could not be found." })).toBeVisible();
  });

  test("GET /api/products validates integer params strictly", async ({ request }) => {
    const ok = await request.get("/api/products?limit=1");
    expect(ok.status()).toBe(200);
    expect((await ok.json()).total).toBe(20);

    for (const bad of ["page=0x2", "limit=1e1", "page=2.0"]) {
      expect((await request.get(`/api/products?${bad}`)).status(), bad).toBe(400);
    }
  });
});
