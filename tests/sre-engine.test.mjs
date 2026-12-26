import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { TOPOLOGY_PRESETS, clonePreset } from "../js/topologies.js";
import {
  analyzeTopology,
  computeSloBudget,
  effectiveNodeAvailability,
} from "../js/sre-engine.js";
import { sealReceipt, verifyReceipt } from "../js/receipt-crypto.js";
import { scanAndRedact } from "../js/privacy-guard.js";

describe("BlastGrid Deterministic SRE Engine", () => {
  it("computes exact serial vs Active-Active parallel availability", () => {
    const serial = effectiveNodeAvailability({ availabilityPct: 99.9, replicas: 1, fault: "healthy" });
    assert.ok(Math.abs(serial - 0.999) < 1e-9);

    const ha2 = effectiveNodeAvailability({ availabilityPct: 99.9, replicas: 2, fault: "healthy" });
    // 1 - (0.001)^2 = 0.999999
    assert.ok(Math.abs(ha2 - 0.999999) < 1e-9);

    const deg = effectiveNodeAvailability({ availabilityPct: 99.9, replicas: 2, fault: "degraded", degradedAvailabilityPct: 98.5 });
    assert.ok(Math.abs(deg - 0.985) < 1e-9);

    const out = effectiveNodeAvailability({ availabilityPct: 99.9, replicas: 2, fault: "outage" });
    assert.equal(out, 0);
  });

  it("analyzes all 3 benchmark presets cleanly with zero cycles and positive SPOF gains", () => {
    for (const preset of TOPOLOGY_PRESETS) {
      const res = analyzeTopology(clonePreset(preset.id), preset.defaultTargetSloPct, 30);
      assert.equal(res.ok, true);
      assert.equal(res.hasCycle, false);
      assert.equal(res.nodeCount, preset.nodes.length);
      assert.ok(res.spofCount > 0);
      assert.ok(res.spofRecommendations[0].deltaAvailabilityPct > 0);
      assert.ok(res.criticalPathLatencyMs > 50);
    }
  });

  it("propagates blast radius across upstream dependents when a critical node degrades or fails", () => {
    const topo = clonePreset("checkout_mesh");
    const ledger = topo.nodes.find((n) => n.id === "ledger_db");
    ledger.fault = "outage";
    const res = analyzeTopology(topo, 99.9, 30);
    assert.equal(res.compositeAvailabilityPct, 0);
    assert.equal(res.sloCompliant, false);
    // ledger_db outage propagates up to payments_adp, inventory_eng, checkout_api, api_gw, edge_cdn
    for (const expectedId of ["ledger_db", "payments_adp", "inventory_eng", "checkout_api", "api_gw", "edge_cdn"]) {
      assert.ok(res.blastRadiusNodeIds.includes(expectedId), `Expected ${expectedId} in blast radius`);
    }
    assert.ok(!res.blastRadiusNodeIds.includes("card_psp"), "Downstream peer card_psp must not be marked impacted");
  });

  it("isolates non-critical leaf faults so critical upstream services are not marked down", () => {
    const topo = clonePreset("ai_inference_mesh");
    const billing = topo.nodes.find((n) => n.id === "billing_meter");
    assert.equal(billing.critical, false);
    billing.fault = "outage";
    const res = analyzeTopology(topo, 99.95, 30);
    assert.ok(res.compositeAvailabilityPct > 99.0);
    assert.deepEqual(res.blastRadiusNodeIds, ["billing_meter"]);
  });

  it("computes exact Google SRE MWMBR error budget minutes, burn rate, alerts, and Prometheus YAML", () => {
    // 99.9% SLO over 30d => 0.1% error budget => 43.2 minutes
    const b1 = computeSloBudget({
      targetSloPct: 99.9,
      windowDays: 30,
      observedErrorRatePct: 1.5, // 15x burn rate => triggers 14.4x Page Critical!
      serviceName: "Checkout API",
    });
    assert.equal(b1.totalBudgetMinutes, 43.2);
    assert.equal(b1.burnRate, 15);
    assert.equal(b1.hoursToExhaustion, 48);
    assert.equal(b1.highestSeverity, "page_critical");
    assert.equal(b1.alerts.filter((a) => a.firing).length, 4);
    assert.ok(b1.prometheusYaml.includes("checkout_api_page_critical"));
    assert.equal(b1.burnSeries.length, 31);
  });

  it("seals Web Crypto SHA-256 receipts and detects 1-byte tampering deterministically", async () => {
    const receipt = await sealReceipt({
      topologyId: "checkout_mesh",
      compositeAvailabilityPct: 99.6502,
      severity: "SEV-2",
      title: "Payments SPOF Audit",
    });
    assert.match(receipt.receiptId, /^BG-[0-9A-F]{6}$/);
    assert.equal(receipt.sha256.length, 64);

    const okCheck = await verifyReceipt(receipt);
    assert.equal(okCheck.ok, true);
    assert.equal(okCheck.valid, true);

    const tampered = structuredClone(receipt);
    tampered.payload.compositeAvailabilityPct = 99.6503;
    const badCheck = await verifyReceipt(tampered);
    assert.equal(badCheck.ok, true);
    assert.equal(badCheck.valid, false);
  });

  it("redacts API keys, emails, RFC1918 IPs, internal hosts, and private vault entries", () => {
    const text = "Contact alice@corp.example on 10.24.0.8 (db01.internal) with sk-live1234567890abcdef for ACME-991.";
    const res = scanAndRedact(text, {
      ownerEmail: "alice@corp.example",
      tenantCode: "ACME-991",
      internalHost: "db01.internal",
      revenuePerMin: "$4500/min",
    });
    assert.equal(res.clean, false);
    assert.ok(res.findingCount >= 4);
    assert.ok(!res.redactedText.includes("alice@corp.example"));
    assert.ok(!res.redactedText.includes("10.24.0.8"));
    assert.ok(!res.redactedText.includes("sk-live1234567890abcdef"));
    assert.ok(!res.redactedText.includes("ACME-991"));
  });
});
