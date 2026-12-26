import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";

test("saves payment photos for low-risk screenings and does not accept new video uploads", async (context) => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "sentinelpay-api-evidence-"));
  const previousDirectory = process.env.SENTINELPAY_EVIDENCE_DIR;
  process.env.SENTINELPAY_EVIDENCE_DIR = directory;
  const [{ default: express }, { api }, { loadEvidence }] = await Promise.all([
    import("express"),
    import("./api.js"),
    import("../store/evidence-storage.js")
  ]);
  const app = express();
  app.use(express.json());
  app.use("/api", api);
  const server = app.listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  context.after(async () => {
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    await rm(directory, { recursive: true, force: true });
    if (previousDirectory === undefined) delete process.env.SENTINELPAY_EVIDENCE_DIR;
    else process.env.SENTINELPAY_EVIDENCE_DIR = previousDirectory;
  });
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  const screeningResponse = await fetch(`${baseUrl}/api/screenings`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ amount: 1250000, recipient: "Photo Test", profile: "calm" })
  });
  assert.equal(screeningResponse.status, 201);
  const screening = await screeningResponse.json();
  assert.ok(screening.transaction.risk < 40);

  const photo = Buffer.from("payment photo bytes");
  const saveResponse = await fetch(`${baseUrl}/api/evidence/${screening.transaction.id}/image`, {
    method: "POST",
    headers: { "Content-Type": "image/jpeg" },
    body: photo
  });
  assert.equal(saveResponse.status, 201);
  const record = (await saveResponse.json()).evidence;
  assert.equal(record.imageType, "image/jpeg");
  assert.equal(record.imageUrl, `/api/evidence/${record.id}/image`);

  const imageResponse = await fetch(`${baseUrl}${record.imageUrl}`);
  assert.equal(imageResponse.status, 200);
  assert.deepEqual(Buffer.from(await imageResponse.arrayBuffer()), photo);
  const restored = await loadEvidence(directory);
  assert.deepEqual(restored.find((item) => item.id === record.id), record);

  const videoResponse = await fetch(`${baseUrl}/api/evidence/${screening.transaction.id}/clip`, {
    method: "POST",
    headers: { "Content-Type": "video/webm" },
    body: Buffer.from("video bytes")
  });
  assert.equal(videoResponse.status, 404);
});