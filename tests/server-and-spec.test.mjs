import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createStaticServer } from "../scripts/serve.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

describe("BlastGrid Static Server Security & Open Agentic Web Artifacts", () => {
  let server;
  let baseUrl;

  before(async () => {
    server = createStaticServer(ROOT);
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    const addr = server.address();
    baseUrl = `http://127.0.0.1:${addr.port}`;
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  it("serves public Open Agentic Web files with Access-Control-Allow-Origin: * and valid JSON", async () => {
    for (const rel of [
      "/agent-manifest.json",
      "/blastgrid_sre.network.json",
      "/links.json",
      "/agent-mcp.json",
      "/.well-known/nsdeploy.json",
      "/.well-known/nsdeploy-agent.json",
      "/bridge/agent-manifest.json",
    ]) {
      const resp = await fetch(`${baseUrl}${rel}`, {
        headers: { Origin: "https://caller.example" },
      });
      assert.equal(resp.status, 200, `Expected 200 for ${rel}`);
      assert.equal(resp.headers.get("access-control-allow-origin"), "*");
      assert.equal(resp.headers.get("x-content-type-options"), "nosniff");
      const json = await resp.json();
      assert.equal(typeof json, "object");
    }
  });

  it("blocks path traversal, null bytes, and internal scripts/tests/package files", async () => {
    const rawRequest = (rawPath) =>
      new Promise((resolve, reject) => {
        const u = new URL(baseUrl);
        const req = http.request(
          { hostname: u.hostname, port: u.port, path: rawPath, method: "GET" },
          (res) => {
            res.resume();
            resolve(res.statusCode);
          },
        );
        req.on("error", reject);
        req.end();
      });

    for (const p of [
      "/%2e%2e/secret.txt",
      "/../etc/passwd",
      "/index.html%00.js",
      "/package.json",
      "/PACKAGE.JSON",
      "//package.json",
      "/scripts/serve.mjs",
      "/SCRIPTS/serve.mjs",
      "/tests/sre-engine.test.mjs",
      "/TESTS/sre-engine.test.mjs",
    ]) {
      const status = await rawRequest(p);
      assert.ok(status === 400 || status === 403 || status === 404, `Expected rejection for ${p}, got ${status}`);
    }
  });

  it("keeps manifest actions and network toolbox definitions strictly aligned with zero secrets", () => {
    const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, "agent-manifest.json"), "utf8"));
    const network = JSON.parse(fs.readFileSync(path.join(ROOT, "blastgrid_sre.network.json"), "utf8"));

    assert.equal(manifest.networks[0].name, "blastgrid_sre");
    assert.equal(manifest.networks[0].front_man, "blastgrid_coordinator");
    assert.equal(manifest.llm_router.mock, false);

    const networkToolNames = new Set(network.tools.map((t) => t.name));
    for (const act of manifest.actions.agentTools) {
      assert.ok(networkToolNames.has(`website_${act}`), `Missing toolbox website_${act} in network JSON`);
    }

    const combined = JSON.stringify(manifest) + JSON.stringify(network);
    assert.ok(!/sk-[a-zA-Z0-9_-]{16,}|otk_[a-zA-Z0-9_-]{12,}|AIza[0-9A-Za-z_-]{20,}/.test(combined));
  });
});
