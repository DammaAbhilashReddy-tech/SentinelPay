import express, { Router } from "express";
import { config } from "../config.js";
import { store } from "../store/memory-store.js";
import { getEvidenceClipPath, getEvidenceImagePath, persistEvidence } from "../store/evidence-storage.js";
import { assessScreening, validateScreening } from "../services/screening-service.js";

export const api = Router();
let evidenceWriteQueue = Promise.resolve();

function createPersistentEvidence(transaction, media) {
  const operation = evidenceWriteQueue.then(async () => {
    const record = store.createEvidence(transaction, media?.mediaType || "", media?.contentType || "");
    try {
      await persistEvidence(store.listEvidence(), media ? { ...media, id: record.id } : undefined);
      return record;
    } catch (error) {
      store.removeEvidence(record.id);
      throw error;
    }
  });
  evidenceWriteQueue = operation.catch(() => {});
  return operation;
}

api.get("/health", (_request, response) => {
  response.json({ status: "ok", mode: "demo", timestamp: new Date().toISOString() });
});

api.get("/overview", (_request, response) => {
  response.json({
    metrics: store.getMetrics(),
    transactions: store.listTransactions().slice(0, 6),
    threshold: config.screeningThreshold,
    demoMode: config.demoMode
  });
});

api.get("/transactions", (request, response) => {
  const query = String(request.query.q || "").trim().toLowerCase();
  const status = String(request.query.status || "All").trim().toLowerCase();
  const transactions = store.listTransactions().filter((transaction) => {
    const matchesQuery = !query || `${transaction.id} ${transaction.recipient}`.toLowerCase().includes(query);
    const matchesStatus = status === "all" ||
      (status === "review" ? transaction.risk >= 40 : status === "low" ? transaction.risk < 40 : true);
    return matchesQuery && matchesStatus;
  });
  response.json({ transactions });
});

api.get("/evidence", (_request, response) => {
  response.json({ evidence: store.listEvidence() });
});

api.post("/screenings", (request, response) => {
  const errors = validateScreening(request.body, config.screeningThreshold);
  if (errors.length) return response.status(400).json({ error: "Invalid screening request.", details: errors });
  const assessment = assessScreening(request.body.profile);
  const transaction = store.createScreening({
    amount: request.body.amount,
    recipient: request.body.recipient.trim(),
    reference: request.body.reference?.trim()
  }, assessment);
  return response.status(201).json({ assessment, transaction, demoMode: config.demoMode });
});

api.get("/evidence/:id/clip", (request, response, next) => {
  const record = store.listEvidence().find((item) => item.id === request.params.id);
  if (!record?.clipType) return response.status(404).json({ error: "Evidence clip was not found." });
  let clipPath;
  try {
    clipPath = getEvidenceClipPath(record.id, record.clipType);
  } catch (error) {
    return next(error);
  }
  response.set("Cache-Control", "private, no-store");
  return response.sendFile(clipPath, (error) => {
    if (!error) return;
    if (error.code === "ENOENT" && !response.headersSent) {
      return response.status(404).json({ error: "Evidence clip was not found." });
    }
    return next(error);
  });
});

api.get("/evidence/:id/image", (request, response, next) => {
  const record = store.listEvidence().find((item) => item.id === request.params.id);
  if (!record?.imageType) return response.status(404).json({ error: "Evidence image was not found." });
  let imagePath;
  try {
    imagePath = getEvidenceImagePath(record.id, record.imageType);
  } catch (error) {
    return next(error);
  }
  response.set("Cache-Control", "private, no-store");
  return response.sendFile(imagePath, (error) => {
    if (!error) return;
    if (error.code === "ENOENT" && !response.headersSent) {
      return response.status(404).json({ error: "Evidence image was not found." });
    }
    return next(error);
  });
});

api.post("/evidence/:transactionId/image", express.raw({
  type: ["image/jpeg", "image/png", "image/webp"],
  limit: "25mb"
}), async (request, response, next) => {
  const transaction = store.listTransactions().find((item) => item.id === request.params.transactionId);
  if (!transaction) return response.status(404).json({ error: "Transaction was not found." });
  const contentType = request.get("Content-Type")?.split(";")[0].trim().toLowerCase();
  if (!["image/jpeg", "image/png", "image/webp"].includes(contentType)) {
    return response.status(415).json({ error: "Evidence photos must be JPEG, PNG, or WebP images." });
  }
  if (!Buffer.isBuffer(request.body) || !request.body.length) {
    return response.status(400).json({ error: "An evidence photo is required." });
  }

  let record;
  try {
    record = await createPersistentEvidence(transaction, {
      mediaType: "image",
      contentType,
      buffer: request.body
    });
  } catch (error) {
    return next(error);
  }
  return response.status(201).json({ evidence: record, demoMode: config.demoMode });
});

api.post("/evidence", async (request, response, next) => {
  const transaction = store.listTransactions().find((item) => item.id === request.body.transactionId);
  if (!transaction) return response.status(404).json({ error: "Transaction was not found." });
  if (transaction.risk < 40) return response.status(409).json({ error: "Evidence references are only available for elevated demo screenings." });
  let record;
  try {
    record = await createPersistentEvidence(transaction);
  } catch (error) {
    return next(error);
  }
  return response.status(201).json({ evidence: record, demoMode: config.demoMode });
});
