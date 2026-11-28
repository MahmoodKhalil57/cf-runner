import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { cloudflare } from "@cloudflare/vite-plugin";
import mockBackend from "mock-runner/vite";

export function cfBackend({ configPath = "./wrangler.jsonc", root = process.cwd(), banner = "" } = {}) {
  const dir = path.join(root, "node_modules", ".cache", "cf-runner");
  const main = path.join(dir, "worker.ts");
  const at = (rel: string) => JSON.stringify(path.join(root, rel).split(path.sep).join("/"));
  mkdirSync(dir, { recursive: true });
  writeFileSync(
    main,
    [
      'import { createWorker } from "cf-runner/worker";',
      'import { backendOf } from "saastemlycrm-design-system/contracts";',
      `import backend from ${at("payloadcms-config-backend/config.ts")};`,
      `import { code } from ${at("lib/code.ts")};`,
      "",
      "export default createWorker({ config: backendOf(backend, code) });",
      "",
    ].join("\n"),
  );
  return [cloudflare({ configPath, config: { main } }), ...mockBackend({ backend: "network", banner })];
}
