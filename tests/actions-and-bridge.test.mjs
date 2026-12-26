import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { registerActions as registerSiteActions } from "../site-actions.js";
import { registerActions as registerBridgeActions } from "../bridge/bridge-actions.js";
import { App } from "../js/app.js";
import { AssistantMount } from "../site.js";

function collectActions(registerFn) {
  const map = new Map();
  registerFn({
    register(def) {
      map.set(def.name, def);
    },
  });
  return map;
}

describe("BlastGrid Site Actions, Bridge Actions & Confirmation Dialogs", () => {
  it("registers all 9 page actions with accurate read/write/irreversible classifications", () => {
    const actions = collectActions(registerSiteActions);
    assert.equal(actions.size, 9);
    assert.equal(actions.get("get_nexus_state").effect, "read");
    assert.equal(actions.get("compute_slo_budget").effect, "read");
    assert.equal(actions.get("analyze_topology").effect, "read");
    assert.equal(actions.get("verify_receipt_digest").effect, "read");
    assert.equal(actions.get("simulate_node_fault").effect, "write");
    assert.equal(actions.get("toggle_node_redundancy").effect, "write");
    assert.equal(actions.get("stage_postmortem").effect, "write");
    assert.equal(actions.get("seal_postmortem_record").effect, "irreversible");
    assert.equal(actions.get("reset_workspace").effect, "irreversible");
  });

  it("shares 4 public read-only SRE verification actions over bridge/bridge-actions.js with callerOrigins ['*']", async () => {
    const bridge = collectActions(registerBridgeActions);
    assert.equal(bridge.size, 4);
    for (const def of bridge.values()) {
      assert.equal(def.effect, "read");
      assert.equal(def.availability, "bridge");
      assert.deepEqual(def.callerOrigins, ["*"]);
    }

    const state = bridge.get("get_nexus_state").execute();
    assert.equal(state.presets.length, 3);
    const budget = bridge.get("compute_slo_budget").execute({ targetSloPct: 99.9, observedErrorRatePct: 0.6 });
    assert.equal(budget.burnRate, 6);
    const topo = bridge.get("analyze_topology").execute({ presetId: "ai_inference_mesh" });
    assert.equal(topo.ok, true);
    assert.equal(topo.topologyId, "ai_inference_mesh");
  });

  it("never leaks private browser vault secrets in get_nexus_state or sealed SHA-256 receipts", async () => {
    const actions = collectActions(registerSiteActions);
    App.page.store.resetWorkspace({ presetId: "checkout_mesh" });
    App.page.store.updatePrivateVault({
      ownerEmail: "secret-oncall@private.example",
      tenantCode: "TENANT-ULTRA-99",
      internalHost: "pg-primary-01.corp",
      revenuePerMin: "$18200/min",
    });

    const pub = JSON.stringify(actions.get("get_nexus_state").execute());
    assert.ok(!pub.includes("secret-oncall@private.example"));
    assert.ok(!pub.includes("TENANT-ULTRA-99"));
    assert.ok(!pub.includes("pg-primary-01.corp"));
    assert.ok(!pub.includes("$18200/min"));

    // Stage a draft accidentally containing a private vault value -> auto-redacted on seal!
    const staged = actions.get("stage_postmortem").execute({
      title: "Outage for TENANT-ULTRA-99 on pg-primary-01.corp",
      severity: "SEV-1",
      rootCause: "Page secret-oncall@private.example immediately.",
    });
    assert.equal(staged.ok, true);
    assert.equal(staged.redactionClean, false);

    const sealed = await actions.get("seal_postmortem_record").execute({});
    assert.equal(sealed.ok, true);
    assert.ok(sealed.redactionScrubbedCount >= 2);

    const storedReceipt = App.page.store.receipts[0];
    const receiptText = JSON.stringify(storedReceipt);
    assert.ok(!receiptText.includes("secret-oncall@private.example"));
    assert.ok(!receiptText.includes("TENANT-ULTRA-99"));
    assert.ok(!receiptText.includes("pg-primary-01.corp"));

    const verified = await actions.get("verify_receipt_digest").execute({ receiptId: sealed.receiptId });
    assert.equal(verified.valid, true);
  });

  it("preserves and redacts multi-line postmortem summaries and titles without truncating lines", async () => {
    const actions = collectActions(registerSiteActions);
    App.page.store.resetWorkspace({ presetId: "checkout_mesh" });
    const multiSummary = "Line1: Payments Adapter degraded.\nLine2: contact alice@corp.internal on 10.0.0.5.\nLine3: failover validated.";
    const check = App.page.store.checkSealPostmortem({
      title: "Multi-line Incident\nfor alice@corp.internal",
      severity: "SEV-2",
      summary: multiSummary,
    });
    assert.equal(check.ok, true);
    assert.ok(check.summary.includes("Line1: Payments Adapter degraded."));
    assert.ok(check.summary.includes("Line3: failover validated."));
    assert.ok(!check.summary.includes("alice@corp.internal"));
    assert.ok(!check.summary.includes("10.0.0.5"));
    assert.ok(!check.title.includes("alice@corp.internal"));

    const sealed = await actions.get("seal_postmortem_record").execute({
      title: "Multi-line Incident",
      severity: "SEV-2",
      summary: multiSummary,
    });
    assert.equal(sealed.ok, true);
    const stored = App.page.store.receipts[0];
    assert.ok(stored.payload.rootCause.includes("Line3: failover validated."));
    assert.ok(!stored.payload.rootCause.includes("alice@corp.internal"));
  });

  it("builds human-readable confirmation dialog details for irreversible actions and refuses invalid inputs cleanly", () => {
    App.page.store.resetWorkspace({ presetId: "checkout_mesh" });
    const sealDlg = AssistantMount.dialogContent({
      action: "seal_postmortem_record",
      origin: "https://blastgrid.example",
      effect: "irreversible",
      arguments: { severity: "SEV-2", title: "Checkout Readiness Audit" },
    });
    assert.equal(sealDlg.refusal, undefined);
    assert.equal(sealDlg.confirm, "Seal SHA-256 receipt");
    assert.equal(sealDlg.decline, "Don't seal");
    assert.equal(sealDlg.details["Private Vault"], "Excluded (browser-local only)");

    const badDlg = AssistantMount.dialogContent({
      action: "seal_postmortem_record",
      origin: "https://blastgrid.example",
      effect: "irreversible",
      arguments: { severity: "INVALID-SEV" },
    });
    assert.ok(typeof badDlg.refusal === "string" && badDlg.refusal.length > 0);
  });

  it("supports fault injection and redundancy upgrades via site actions", () => {
    const actions = collectActions(registerSiteActions);
    App.page.store.resetWorkspace({ presetId: "checkout_mesh" });
    const before = actions.get("get_nexus_state").execute().compositeAvailabilityPct;

    const faultRes = actions.get("simulate_node_fault").execute({
      nodeId: "payments_adp",
      fault: "degraded",
      degradedAvailabilityPct: 98.5,
    });
    assert.equal(faultRes.ok, true);
    assert.ok(faultRes.compositeAvailabilityPct < before);
    assert.ok(faultRes.blastRadiusCount >= 3);

    actions.get("simulate_node_fault").execute({ nodeId: "payments_adp", fault: "healthy" });
    const upgRes = actions.get("toggle_node_redundancy").execute({ nodeId: "payments_adp", replicas: 2 });
    assert.equal(upgRes.ok, true);
    assert.ok(upgRes.deltaAvailabilityPct > 0);
  });
});
