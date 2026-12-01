import { randomUUID } from "node:crypto";
import { rmSync } from "node:fs";
import type { DatabaseSync } from "node:sqlite";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, vi } from "vitest";

// Each integration test file gets its own SQLite file, created and seeded by lib/db.ts on first use,
// so tests never touch data/greenly.db and can't see each other's writes.
const file = path.join(tmpdir(), `greenly-test-${randomUUID()}.db`);
process.env.DATABASE_PATH = file;

// Outside the Next runtime there is no cache handler, so the "use cache" helpers are no-ops here:
// every request reads SQLite directly.
vi.mock("next/cache", () => ({ cacheLife: () => {}, cacheTag: () => {} }));

afterAll(() => {
  const g = globalThis as typeof globalThis & { greenlyDb?: DatabaseSync };
  g.greenlyDb?.close();
  delete g.greenlyDb;
  for (const suffix of ["", "-wal", "-shm"]) rmSync(file + suffix, { force: true });
});
