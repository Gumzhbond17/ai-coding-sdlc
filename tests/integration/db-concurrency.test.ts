import { execFile } from "node:child_process";
import { randomUUID } from "node:crypto";
import { rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { afterAll, describe, expect, it } from "vitest";
import { BANNERS, BRANDS, CATEGORIES, PRODUCTS } from "@/lib/catalog";

// `next build` prerenders in parallel workers, so several processes can open a fresh database file
// at the same moment. lib/db.ts seeds inside BEGIN IMMEDIATE so exactly one of them seeds and the
// others wait (busy_timeout) and then see the rows. Real processes are needed: one process has one connection.

const run = promisify(execFile);
const HELPER = path.resolve(import.meta.dirname, "../helpers/open-db.mjs");
const WORKERS = 6;
const file = path.join(tmpdir(), `greenly-test-race-${randomUUID()}.db`);

/** Runs the helper in a new Node process; with `startAt`, it waits until then before opening the file. */
const openInChild = async (startAt = 0) => {
  const { stdout } = await run(process.execPath, ["--disable-warning=ExperimentalWarning", HELPER], {
    env: { ...process.env, DATABASE_PATH: file, START_AT: String(startAt) },
  });
  return JSON.parse(stdout);
};

afterAll(() => {
  for (const suffix of ["", "-wal", "-shm"]) rmSync(file + suffix, { force: true });
});

describe("lib/db: concurrent first open", () => {
  const seeded = { products: PRODUCTS.length, categories: CATEGORIES.length, brands: BRANDS.length, banners: BANNERS.length };

  it(`seeds a fresh file exactly once when ${WORKERS} processes open it at the same time`, async () => {
    const startAt = Date.now() + 2_000;
    const results = await Promise.all(Array.from({ length: WORKERS }, () => openInChild(startAt)));
    // A double seed would fail on the categories/products primary keys or duplicate the brands rows.
    for (const counts of results) expect(counts).toEqual(seeded);
  }, 30_000);

  it("does not reseed when the file is opened again later", async () => {
    expect(await openInChild()).toEqual(seeded);
  }, 30_000);
});
