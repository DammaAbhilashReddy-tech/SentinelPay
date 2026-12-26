import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";

const defaultDirectory = process.env.SENTINELPAY_EVIDENCE_DIR
  ? path.resolve(process.env.SENTINELPAY_EVIDENCE_DIR)
  : path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "data", "evidence");
let persistenceQueue = Promise.resolve();

function fileExtension(contentType, mediaType) {
  if (mediaType === "image") {
    if (contentType === "image/jpeg") return ".jpg";
    if (contentType === "image/png") return ".png";
    if (contentType === "image/webp") return ".webp";
    throw new Error("Unsupported evidence image format.");
  }
  if (contentType === "video/webm") return ".webm";
  if (contentType === "video/mp4") return ".mp4";
  throw new Error("Unsupported evidence clip format.");
}

function evidenceMediaPath(id, contentType, mediaType, directory) {
  if (!/^CID-DEMO-[A-F0-9]{1,8}$/i.test(id)) {
    throw new Error("Invalid evidence reference.");
  }
  const folder = mediaType === "image" ? "images" : "clips";
  return path.join(directory, folder, `${id}${fileExtension(contentType, mediaType)}`);
}

export function getEvidenceClipPath(id, contentType, directory = defaultDirectory) {
  return evidenceMediaPath(id, contentType, "clip", directory);
}

export function getEvidenceImagePath(id, contentType, directory = defaultDirectory) {
  return evidenceMediaPath(id, contentType, "image", directory);
}

export async function loadEvidence(directory = defaultDirectory) {
  let contents;
  try {
    contents = await readFile(path.join(directory, "index.json"), "utf8");
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }

  const records = JSON.parse(contents);
  if (!Array.isArray(records) || records.some((record) =>
    !record || typeof record.id !== "string" || typeof record.transactionId !== "string"
  )) {
    throw new Error("Saved evidence data is invalid.");
  }
  return records;
}

export function persistEvidence(records, media, directory = defaultDirectory) {
  const snapshot = JSON.stringify(records, null, 2);
  const operation = persistenceQueue.then(async () => {
    await mkdir(path.join(directory, "clips"), { recursive: true });
    if (media?.mediaType === "image") {
      await mkdir(path.join(directory, "images"), { recursive: true });
    }
    const temporaryIndex = path.join(directory, `index.${randomUUID()}.tmp`);
    let mediaPath = "";
    try {
      if (media) {
        const mediaType = media.mediaType || (media.contentType.startsWith("image/") ? "image" : "clip");
        mediaPath = evidenceMediaPath(media.id, media.contentType, mediaType, directory);
        await writeFile(mediaPath, media.buffer, { flag: "wx" });
      }
      await writeFile(temporaryIndex, snapshot, "utf8");
      await rename(temporaryIndex, path.join(directory, "index.json"));
    } catch (error) {
      await rm(temporaryIndex, { force: true });
      if (mediaPath) await rm(mediaPath, { force: true });
      throw error;
    }
  });
  persistenceQueue = operation.catch(() => {});
  return operation;
}
