import type { Page } from "@playwright/test";

/** The number badge on the header cart link. */
export const cartCount = (page: Page) => page.getByRole("link", { name: "Cart", exact: true }).locator(".count");

/**
 * The purchase panel on /products/[id]. The page also renders related ProductCards with their own
 * quantity steppers and Add To Cart buttons, so product-page queries are scoped to this panel.
 */
export const purchasePanel = (page: Page) => page.locator(".pdp-info");
