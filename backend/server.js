import express from "express";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { config } from "./config.js";
import { api } from "./routes/api.js";
import { loadEvidence } from "./store/evidence-storage.js";
import { store } from "./store/memory-store.js";

const app = express();
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const assetDirectory = path.join(root, "public", "assets");

app.disable("x-powered-by");
app.use(express.json({ limit: "16kb" }));
app.use("/api", api);
app.use("/assets", express.static(assetDirectory, {
  maxAge: 0,
  etag: false,
  index: false,
  setHeaders: (response) => response.setHeader("Cache-Control", "no-store")
}));

app.get("/", async (_request, response, next) => {
  try {
    const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#f7f8fa">
    <meta name="description" content="SentinelPay authorization safety console for high-value digital transfers.">
    <title>SentinelPay — Authorization safety</title>
    <link rel="stylesheet" href="/assets/app.css">
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/assets/app.js"></script>
  </body>
</html>`;
    response.type("html").send(html);
  } catch (error) {
    next(error);
  }
});

app.use((error, _request, response, next) => {
  console.error("Request failed:", error);
  if (response.headersSent) return next(error);
  response.status(error.status === 413 ? 413 : 500).json({
    error: error.status === 413 ? "Evidence media exceeds the 25 MB limit." : "The request could not be completed."
  });
});

const savedEvidence = await loadEvidence();
if (savedEvidence.length) store.restoreEvidence(savedEvidence);

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`SentinelPay API and app listening at http://0.0.0:${PORT}`);
});
;
