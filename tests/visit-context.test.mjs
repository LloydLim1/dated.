import test from "node:test";
import assert from "node:assert/strict";
import {
  cleanVisitContext,
  summarizeVisitContext,
} from "../src/lib/visit-context.mjs";

const review = (visit_time, average, crowd_level = "", noise_level = "") => ({
  visit_time,
  average,
  crowd_level,
  noise_level,
});

test("unknown visit context values are treated as not shared", () => {
  assert.deepEqual(
    cleanVisitContext({ visitTime: "noon", crowdLevel: "busy", noiseLevel: 3 }),
    { visitTime: "", crowdLevel: "busy", noiseLevel: "" },
  );
});

test("time-of-visit groups show scores only with enough reviews", () => {
  const summary = summarizeVisitContext([
    review("evening", 2, "busy", "loud"),
    review("evening", 3, "busy", "lively"),
    review("evening", 4, "moderate", "loud"),
    review("morning", 5, "quiet", "quiet"),
    review("", 4),
  ]);
  const evening = summary.byTime.find((slot) => slot.key === "evening");
  const morning = summary.byTime.find((slot) => slot.key === "morning");
  assert.equal(summary.shared, 4);
  assert.equal(evening.count, 3);
  assert.equal(evening.average, 3);
  assert.equal(evening.busy, 2);
  assert.equal(evening.loud, 2);
  assert.equal(morning.count, 1);
  assert.equal(morning.average, null, "a single reviewer is not singled out");
  assert.equal(morning.busy, null);
  assert.equal(summary.crowd.find((c) => c.key === "busy").count, 2);
});
