import assert from "node:assert/strict";
import test from "node:test";
import { config } from "../config.js";
import { assessScreening, validateScreening } from "./screening-service.js";

const threshold = config.screeningThreshold;

test("accepts an authorization exactly at the high-value threshold", () => {
  assert.equal(threshold, 100_000);
  assert.deepEqual(
    validateScreening({ amount: threshold, recipient: "Northstar Ventures", profile: "calm" }, threshold),
    []
  );
});

test("rejects amounts below the screening threshold", () => {
  const errors = validateScreening({ amount: threshold - 1, recipient: "Northstar Ventures", profile: "calm" }, threshold);
  assert.match(errors[0], /at least ₹1,00,000/);
});

test("rejects invalid amounts, recipients, and signal profiles", () => {
  const errors = validateScreening({ amount: Number.NaN, recipient: "x", profile: "unknown" }, threshold);
  assert.equal(errors.length, 3);
});

test("accepts numeric strings for supported requests", () => {
  assert.deepEqual(
    validateScreening({ amount: "100000", recipient: "Northstar Ventures", profile: "calm" }, threshold),
    []
  );
});

test("handles malformed payloads without throwing", () => {
  assert.equal(validateScreening(null, threshold).length, 3);
});

test("calm profile scores vary within the low-risk range", () => {
  assert.equal(assessScreening("calm", () => 0).score, 0);
  assert.equal(assessScreening("calm", () => 0.999999).score, 39);
});

test("mixed profile scores vary within the review range", () => {
  assert.equal(assessScreening("mixed", () => 0).score, 40);
  assert.equal(assessScreening("mixed", () => 0.999999).score, 69);
});

test("elevated profile scores vary within the elevated range", () => {
  const lowest = assessScreening("elevated", () => 0);
  const highest = assessScreening("elevated", () => 0.999999);
  assert.equal(lowest.score, 70);
  assert.equal(lowest.level, "Elevated");
  assert.equal(lowest.quietReview, true);
  assert.equal(highest.score, 100);
  assert.equal(highest.level, "Elevated");
  assert.match(highest.message, /settlement is not interrupted/);
});

test("calm profile does not raise a review flag", () => {
  const assessment = assessScreening("calm", () => 0.5);
  assert.equal(assessment.level, "Low");
  assert.equal(assessment.quietReview, false);
});
