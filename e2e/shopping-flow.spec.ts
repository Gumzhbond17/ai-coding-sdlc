import { expect, test } from "@playwright/test";
import { cartCount, purchasePanel } from "./helpers";

// Main flow, from the acceptance criteria:
//   Given a shopper on the home page with an empty cart,
//   when they search for "milk", open "Whole Milk Fresh 2L", pick quantity 2 and click Add To Cart,
//   then they see a confirmation toast and the header cart shows 2 items.
test("search → open product → add to cart", async ({ page }) => {
  await page.goto("/");
  await expect(cartCount(page)).toHaveText("0");

  const search = page.getByRole("searchbox", { name: "Search products" });
  await search.fill("milk");
  await search.press("Enter");

  // The header form is a plain GET form, so the empty category select is sent too (`category=&q=milk`).
  await expect(page).toHaveURL(/\/search\?(.*&)?q=milk$/);
  await expect(page.getByRole("heading", { level: 1, name: "Results for “milk”" })).toBeVisible();
  await expect(page.getByRole("status").filter({ hasText: /^\d+ products?$/ })).toBeVisible();

  await page.getByRole("link", { name: "Whole Milk Fresh 2L" }).click();
  await expect(page).toHaveURL(/\/products\/5$/);
  await expect(page.getByRole("heading", { level: 1, name: "Whole Milk Fresh 2L" })).toBeVisible();

  const panel = purchasePanel(page);
  await panel.getByRole("button", { name: "Increase quantity" }).click();
  await expect(panel.getByRole("spinbutton", { name: "Quantity" })).toHaveValue("2");
  await panel.getByRole("button", { name: "Add To Cart" }).click();

  await expect(page.getByText("2 × Whole Milk Fresh 2L added to cart")).toBeVisible();
  await expect(cartCount(page)).toHaveText("2");
});
