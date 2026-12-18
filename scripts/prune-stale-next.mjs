// Removes stale copies of Next.js left behind in pnpm's virtual store.
//
// Why: Pxxl reuses a saved node_modules between deploys and never removes old
// package versions. A leftover next@16.2.6 (from before the security upgrade)
// stays in node_modules/.pnpm, and Pxxl's security scan blocks the deploy even
// though the build uses the current version. On a clean install this finds
// nothing and does nothing.
//
// Only folders named `next@<version>…` whose version differs from the installed
// `next` are removed. Nothing else is touched.

import { existsSync, readdirSync, readFileSync, realpathSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";

const root = process.cwd();
const store = join(root, "node_modules", ".pnpm");
const linked = join(root, "node_modules", "next", "package.json");

if (!existsSync(store) || !existsSync(linked)) {
  console.log("[prune-stale-next] no pnpm store found, skipping");
  process.exit(0);
}

const current = JSON.parse(readFileSync(linked, "utf8")).version;
// The store folder the project actually links to, e.g. next@16.5.1_@babel+core@…
const inUse = realpathSync(dirname(linked)).split(/[\\/]/).at(-3);

let removed = 0;
for (const entry of readdirSync(store)) {
  const match = /^next@(\d+\.\d+\.\d+[^_]*)/.exec(entry);
  if (!match || match[1] === current || entry === inUse) continue;
  rmSync(join(store, entry), { recursive: true, force: true });
  console.log(`[prune-stale-next] removed stale ${entry}`);
  removed++;
}

console.log(`[prune-stale-next] next ${current} in use; removed ${removed} stale cop${removed === 1 ? "y" : "ies"}`);
