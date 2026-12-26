import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { getEvidenceClipPath, getEvidenceImagePath, loadEvidence, persistEvidence } from "./evidence-storage.js";

test("persists evidence metadata and clip bytes for the next server start", async (context) => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "sentinelpay-evidence-"));
  context.after(() => rm(directory, { recursive: true, force: true }));

  const record = {
    id: "CID-DEMO-7F3A91C2",
    transactionId: "TXN-2026-10476",
    clipType: "video/webm",
    clipUrl: "/api/evidence/CID-DEMO-7F3A91C2/clip"
  };
  const clip = Buffer.from("demo clip bytes");
  await persistEvidence([record], { id: record.id, contentType: record.clipType, buffer: clip }, directory);

  assert.deepEqual(await loadEvidence(directory), [record]);
  assert.deepEqual(await readFile(getEvidenceClipPath(record.id, record.clipType, directory)), clip);

  const laterRecord = { id: "CID-DEMO-91CE55A7", transactionId: "TXN-2026-10442" };
  await persistEvidence([laterRecord, record], undefined, directory);
  assert.deepEqual(await loadEvidence(directory), [laterRecord, record]);
  assert.deepEqual(await readFile(getEvidenceClipPath(record.id, record.clipType, directory)), clip);
});

test("rejects evidence references that are unsafe as file names", () => {
  assert.throws(() => getEvidenceClipPath("../private", "video/webm"), /Invalid evidence reference/);
  assert.throws(() => getEvidenceImagePath("../private", "image/jpeg"), /Invalid evidence reference/);
});

test("persists payment photos across server restarts", async (context) => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "sentinelpay-evidence-image-"));
  context.after(() => rm(directory, { recursive: true, force: true }));

  const record = {
    id: "CID-DEMO-91CE55A7",
    transactionId: "TXN-2026-10442",
    imageType: "image/jpeg",
    imageUrl: "/api/evidence/CID-DEMO-91CE55A7/image"
  };
  const photo = Buffer.from("payment photo bytes");
  await persistEvidence([record], {
    id: record.id,
    mediaType: "image",
    contentType: record.imageType,
    buffer: photo
  }, directory);

  assert.deepEqual(await loadEvidence(directory), [record]);
  assert.deepEqual(await readFile(getEvidenceImagePath(record.id, record.imageType, directory)), photo);
});
