import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { loadEnv } from "vite-plus";
import { seedSql } from "../src/seed-sql.ts";
import { seedsFromDir } from "mock-runner/node";

const root = process.cwd();
const wrangler = JSON.parse(
  readFileSync(path.join(root, "wrangler.jsonc"), "utf8")
    .replace(/^\s*\/\/.*$/gm, "")
    .replace(/,(\s*[}\]])/g, "$1"),
) as { d1_databases?: { database_name?: string }[] };
const database = wrangler.d1_databases?.[0]?.database_name;
if (!database) throw new Error("wrangler.jsonc has no D1 database.");
const at = process.argv.indexOf("--mode");
const mode = at > 0 ? (process.argv[at + 1] ?? "cf.local") : "cf.local";
Object.assign(process.env, loadEnv(mode, root, ""));
const D1_TARGET = process.env.D1_TARGET === "remote" ? "remote" : "local";
const reset = process.argv.includes("--reset");
const { default: config } = await import(pathToFileURL(path.join(root, "src/config.ts")).href);

const file = path.join(root, ".wrangler", "seed.sql");
mkdirSync(path.dirname(file), { recursive: true });
writeFileSync(file, await seedSql(config, seedsFromDir(path.join(root, "src/seed")), { reset }));
const run = spawnSync("wrangler", ["d1", "execute", database, `--${D1_TARGET}`, "--file", file, "--yes"], {
  cwd: root,
  stdio: "inherit",
  shell: true,
});
process.exit(run.status ?? 1);
