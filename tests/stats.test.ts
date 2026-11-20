import test from "node:test";
import assert from "node:assert/strict";
import { computeStats, visitorOutcomes } from "../src/lib/stats.ts";
const group = (key: string, exposures: number, conversions: number) => ({
  key,
  name: key,
  exposures,
  conversions,
});
test("empty, sparse and all-converted samples never produce a premature comparison", () => {
  assert.deepEqual(computeStats([]).variants, []);
  for (const values of [
    [group("control", 20, 0), group("a", 20, 20)],
    [group("control", 100, 100), group("a", 100, 100)],
    [group("control", 99, 20), group("a", 99, 40)],
  ]) {
    const result = computeStats(values);
    assert.equal(result.hasWinner, false);
    assert.equal(result.variants[1].adjustedPValue, null);
    assert.equal(result.variants[1].significant, false);
  }
});
test("known rate/interval and Bonferroni-adjusted comparison remain descriptive", () => {
  const two = computeStats([
    group("control", 1000, 100),
    group("a", 1000, 150),
  ]);
  const three = computeStats([
    group("control", 1000, 100),
    group("a", 1000, 150),
    group("b", 1000, 140),
  ]);
  assert.equal(two.variants[0].rate, 0.1);
  assert.ok(
    Math.abs(two.variants[0].confidenceInterval[0] - 0.0829094) < 0.00001,
  );
  assert.ok(
    Math.abs(two.variants[0].confidenceInterval[1] - 0.120152) < 0.00001,
  );
  assert.ok(
    two.variants[1].pValue! > 0.0005 && two.variants[1].pValue! < 0.001,
  );
  assert.equal(three.variants[1].adjustedPValue, two.variants[1].pValue! * 2);
  assert.equal(two.hasWinner, false);
  assert.equal(two.winnerKey, null);
  assert.equal(two.variants[1].confidence, null);
});
test("invalid visitor counts and duplicate variants are rejected", () => {
  for (const value of [
    group("x", 1, 2),
    group("x", -1, 0),
    group("x", 10, 1.5),
  ])
    assert.throws(() => computeStats([value]));
  assert.throws(() => computeStats([group("x", 100, 10), group("x", 100, 15)]));
});
test("outcomes deduplicate visitors, match goals and exclude conflicting assignments", () => {
  const event = (
    visitorId: string,
    variantId: string,
    type: string,
    eventName: string | null = null,
    time = 1,
  ) => ({ visitorId, variantId, type, eventName, createdAt: new Date(time) });
  const result = visitorOutcomes(
    [
      { id: "c", key: "control", name: "Control" },
      { id: "a", key: "a", name: "A" },
    ],
    [
      event("one", "c", "exposure"),
      event("one", "c", "exposure"),
      event("one", "c", "conversion", "purchase", 2),
      event("one", "c", "conversion", "purchase", 3),
      event("wrong-goal", "a", "exposure"),
      event("wrong-goal", "a", "conversion", "signup", 2),
      event("unexposed", "a", "conversion", "purchase", 2),
      event("conflict", "a", "exposure"),
      event("conflict", "c", "exposure"),
      event("conflict", "c", "conversion", "purchase", 2),
      event("early", "a", "exposure", null, 3),
      event("early", "a", "conversion", "purchase", 1),
    ],
    "purchase",
  );
  assert.equal(result.excludedVisitors, 1);
  assert.equal(result.variants[0].exposures, 1);
  assert.equal(result.variants[0].conversions, 1);
  assert.equal(result.variants[1].exposures, 2);
  assert.equal(result.variants[1].conversions, 0);
});
