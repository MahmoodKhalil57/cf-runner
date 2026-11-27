import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { cloudflare } from "@cloudflare/vite-plugin";

export function cfBackend({ configPath = "./wrangler.jsonc", root = process.cwd() } = {}) {
  const dir = path.join(root, "node_modules", ".cache", "cf-runner");
  const main = path.join(dir, "worker.ts");
  const config = path.join(root, "payloadcms-config", "config.ts").split(path.sep).join("/");
  mkdirSync(dir, { recursive: true });
  writeFileSync(
    main,
    `import { createWorker } from "cf-runner/worker";\nimport config from "${config}";\n\nexport default createWorker({ config });\n`,
  );
  return cloudflare({ configPath, config: { main } });
}
