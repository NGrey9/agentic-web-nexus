# BlastGrid — Open Agentic Web SRE Topology, Error-Budget & SHA-256 Postmortem Workbench

> Built for **The Open Agentic Web Challenge (Cognizant AI Lab)** — conforming 100% to the **Worldwide Open Agentic Web MVP Specification (Profile 0.3)**.

**BlastGrid** is a zero-backend, browser-native **Site Reliability Engineering (SRE) Workbench** and **3-agent Neuro SAN network** that solves a daily production engineering problem without server lock-in or LLM hallucination:

1. **Deterministic Blast-Radius & Composite SLO Math (Zero API Key Required):** Inspect interactive microservice DAGs, inject live faults (`Degraded 98.5%`, `Outage 0%`), watch cascading upstream blast radii propagate in real time, and rank Single Points of Failure (SPOFs) by exact parallel availability gain (`1 - (1 - a)²`).
2. **Exact Google SRE Workbook Multi-Window Multi-Burn-Rate (MWMBR) Alerting:** Automatically computes 30-day error budgets, burn rates, exact hours-to-exhaustion, all 4 canonical Google SRE alert tiers (`14.4×` 1h/5m, `6×` 6h/30m, `3×` 24h/2h, `1×` 3d/6h), a 30-day SVG burn-down chart, and copy-ready **Prometheus / Alertmanager YAML**.
3. **Browser-Local Private Incident Vault & Tamper-Evident Web Crypto SHA-256 Receipts:** Keeps sensitive tenant IDs, internal hostnames, on-call emails, and financial impact figures strictly browser-local; runs a deterministic PII/secret egress redaction scanner; and seals sanitized blameless postmortems into Web Crypto SHA-256 receipts (`BG-XXXXXX`) with 1-byte tamper verification.
4. **3-Agent In-Browser Neuro SAN Network + Reusable Cross-Origin Action Bridge:** Publishes `agent-manifest.json`, `blastgrid_sre.network.json`, and `bridge/action-bridge.html` (`callerOrigins: ["*"]`) so ANY other Open Agentic Website can call BlastGrid's 4 read-only SRE verification tools right from the visitor's browser — on the visitor's own BYOK LLM provider (Mozilla Otari, OpenRouter, OpenAI, Anthropic, Gemini, or local Ollama).

---

## Architecture & Open Agentic Web Conformance (MVP Profile 0.3)

| Artifact | Purpose |
|---|---|
| [`agent-manifest.json`](./agent-manifest.json) | Public MVP Profile 0.3 manifest declaring network `blastgrid_sre`, front agent `blastgrid_coordinator`, BYOK router (`https://api.otari.ai/api/v1`), peer policy, and 9 typed site actions. |
| [`blastgrid_sre.hocon`](./blastgrid_sre.hocon) & [`blastgrid_sre.network.json`](./blastgrid_sre.network.json) | Canonical 3-agent Neuro SAN DAG: `blastgrid_coordinator` (Front Agent) -> `slo_mathematician` (faults, failover, MWMBR math) + `incident_scribe` (redacted postmortems, confirmation-gated SHA-256 seals & resets). |
| [`runtime/`](./runtime/) | Cognizant's official Open Agentic Web browser runtime (`Apache-2.0`, unmodified). |
| [`site-actions.js`](./site-actions.js) & [`site.js`](./site.js) | Registers 9 strongly typed `website_*` tools (`4 read`, `3 write`, `2 irreversible`) and enforces human-readable `<dialog>` confirmation before `seal_postmortem_record` and `reset_workspace`. |
| [`bridge/bridge-actions.js`](./bridge/bridge-actions.js) | Public cross-origin Action Bridge (`callerOrigins: ["*"]`) sharing 4 read-only SRE actions (`get_nexus_state`, `compute_slo_budget`, `analyze_topology`, `verify_receipt_digest`) with any Open Agentic Website. |
| [`js/sre-engine.js`](./js/sre-engine.js) | Zero-dependency ES module reusable in both browsers and Node.js (`analyzeTopology`, `computeSloBudget`, `effectiveNodeAvailability`). |
| [`_headers`](./_headers) & [`vercel.json`](./vercel.json) | Ready-to-deploy `Access-Control-Allow-Origin: *` static hosting rules for Cloudflare Pages, Netlify, Vercel, or GitHub Pages. |

---

## Quick Start (Zero Dependencies — Node.js 22+)

### 1. Run Locally (with CORS headers for Open Agentic Web conformance)
```bash
npm run serve
# Open http://127.0.0.1:8090/
```
- The **interactive SRE Topology DAG, SPOF Remediations, Google SRE MWMBR Alerts, Private Vault & SHA-256 Receipt Sealer** work **100% with zero API key**.
- To chat with the **3-Agent Neuro SAN Assistant**, expand **⚙ AI model settings (BYOK)** and paste your Mozilla Otari, OpenRouter, OpenAI, Anthropic, or Gemini key (sent directly from your browser ONLY to your chosen LLM provider).

### 2. Run Automated Tests
```bash
npm test
```
Runs `node --test "tests/*.test.mjs"` verifying composite availability math, blast-radius propagation, Google SRE MWMBR equations, Web Crypto SHA-256 sealing & 1-byte tamper detection, PII/secret egress redaction, all 9 site actions, all 4 bridge actions, confirmation dialog refusals, and static server CORS/traversal protection.

### 3. Verify Stage 1 Official Conformance
Against Cognizant's official `cognizant-ai-labs/agentic-web` conformance checker (`conformance/check_site.mjs`):
```bash
# With BlastGrid served locally at http://127.0.0.1:8090/
node conformance/check_site.mjs http://127.0.0.1:8090/ --local-site --scripted-only
```
Expected verdict: **`Result: PASS`** (`0` FAILs across manifest, CORS, network parse/references/grounding, live Chrome execution, grounded tool calls, confirmation dialog gating on irreversible actions, and zero key leaks).

---

## License
- Application code & reusable SRE library: [MIT License](./LICENSE).
- Browser runtime under `runtime/`: Apache License 2.0 (`runtime/LICENSE.txt`).
