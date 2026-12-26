# Open Agentic Web Challenge — Devpost Submission Dossier

- **Project Name:** **BlastGrid** — Open Agentic Web SRE Topology, Error-Budget & SHA-256 Postmortem Workbench
- **Repository:** `https://github.com/NGrey9/agentic-web-nexus`
- **Public Static Deployment Ready:** GitHub Pages (`https://ngrey9.github.io/agentic-web-nexus/`) or Vercel/Cloudflare Pages (`_headers` + `vercel.json` pre-configured with `Access-Control-Allow-Origin: *`)
- **Author:** Thanh Nhan Nguyen (`NGrey9`, NhanNT Studio, Vietnam)
- **License:** MIT (browser runtime under `runtime/` is Apache-2.0)

---

## 1. Description (Original Author Summary for Devpost)

### What Problem BlastGrid Solves
When engineering teams ship a microservice change or declare a 99.9%–99.99% SLA, two costly mistakes happen every week:
1. **Hidden Single Points of Failure (SPOFs):** A checkout or AI inference pipeline with five 99.93% serial dependencies actually delivers ~99.65% composite availability — silently breaching a 99.9% SLO before a single incident occurs.
2. **Broken Alerting & Unverified Postmortems:** Teams either page engineers on noisy raw thresholds instead of Google SRE Multi-Window Multi-Burn-Rate (MWMBR) error budgets, or paste internal customer/host details into cloud chatbots to draft postmortems.

**BlastGrid** puts a complete, deterministic SRE workbench AND a **3-agent Open Agentic Web network (MVP Profile 0.3)** directly inside a static web page with zero backend servers and zero publisher LLM costs:
- **Zero-Key Interactive SRE Engine (`js/sre-engine.js`):** Click any node on the interactive SVG Service Dependency DAG to inject a fault (`Degraded 98.5%`, `Outage 0%`) or upgrade a SPOF to `Active-Active ×2` (`1 - (1 - a)²`), watch blast radii ripple live, inspect the 30-day SVG burn-down chart, and copy Prometheus/Alertmanager MWMBR YAML rules.
- **3-Agent Neuro SAN Network (`blastgrid_sre.network.json`):** `blastgrid_coordinator` orchestrates `slo_mathematician` (live fault & failover simulation, MWMBR equations) and `incident_scribe` (redacted postmortem staging, confirmation-gated SHA-256 receipt sealing & workspace resets) directly in the visitor's browser on their chosen BYOK LLM provider.
- **Browser-Local Privacy Boundary & Cryptographic Receipts (`js/privacy-guard.js`, `js/receipt-crypto.js`):** Sensitive internal vault metadata (on-call emails, tenant IDs, RFC1918 hosts, revenue impact) stays strictly in browser memory, never enters model context or peer bridges, is auto-redacted by the Egress Guard, and sanitized postmortems are sealed with real **Web Crypto SHA-256** digests with 1-byte tamper verification.
- **Reusable Open Agentic Web Component (`bridge/bridge-actions.js`):** Shares 4 public read-only SRE verification actions (`get_nexus_state`, `compute_slo_budget`, `analyze_topology`, `verify_receipt_digest`) with `callerOrigins: ["*"]`, plus the zero-dependency ES module `js/sre-engine.js` for any developer or peer agent site to reuse.

---

## 2. Under-2-Minute Demo Video Script (For Recording)

- **0:00–0:20 — Zero-Key Interactive Topology & Blast Radius:** Open the deployed URL in Chrome. Show the Global Checkout & Payments Mesh (`99.65%` composite vs `99.9%` SLO, `5 SPOFs`). Click `Payments Adapter` -> click `Degrade 98.5%` -> watch blast radius ripple up to `Checkout API`, `API Gateway`, and `Edge CDN` and watch the 30-day Error Budget Burn-Down chart plunge to exhaustion.
- **0:20–0:45 — Active-Active Failover & Google SRE MWMBR Alerts:** Click **Apply Active-Active ×2** on top SPOFs -> watch composite availability jump above `99.9%`. Switch to **MWMBR Alerts** tab to show the 4 canonical Google SRE tiers (`14.4× / 6× / 3× / 1×`) and copyable Prometheus YAML.
- **0:45–1:10 — Private Incident Vault & Web Crypto SHA-256 Sealing:** Switch to **Postmortem & SHA-256**, enter a dummy internal host/email in the browser-local Private Vault, paste it into the draft to show the **Egress Guard** flagging & scrubbing it, seal a **SHA-256 receipt (`BG-XXXXXX`)**, click **Verify Latest** (`VERIFIED`), then click **Simulate 1-Byte Tamper** (`ALERT: Tampering detected`).
- **1:10–1:50 — Live 3-Agent BYOK Open Agentic Web Runtime:** Scroll to the **BlastGrid 3-Agent SRE Command Assistant** (`#agent-app`), show `⚙ AI model settings (BYOK)` with Otari / OpenRouter / OpenAI / Gemini, ask the coordinator to audit SPOFs and seal a receipt -> show `blastgrid_coordinator` delegating to `slo_mathematician` / `incident_scribe`, and show the browser's explicit confirmation `<dialog>` popping up before sealing!

---

## 3. Honest Disclosure & Verification Evidence
- All 3 topology presets (`checkout_mesh`, `ai_inference_mesh`, `clinical_ehr_core`) use transparent engineering modeling defaults clearly labeled in the UI and code; BlastGrid does not connect to live production clusters or PagerDuty.
- **Stage 1 Official Conformance (`cognizant-ai-labs/agentic-web/conformance/check_site.mjs`):** Verified `Result: PASS` (`0` FAILs across files, CORS, network parse/validation, live Chrome scripted execution, grounded tool calls, confirmation dialog gating on irreversible actions, and BYOK key isolation).
- **Automated Unit & Integration Tests (`npm test`):** 100% PASS (zero external dependencies).
- **Playwright Chrome QA:** `0` console errors, `0` page errors, `0` horizontal overflow at `1440×900` desktop and `390×844` mobile.
