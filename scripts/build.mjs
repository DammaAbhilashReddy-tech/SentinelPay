import { build, context } from "esbuild";
import { mkdir } from "node:fs/promises";

const watch = process.argv.includes("--watch");
const output = "public/assets";

await mkdir(output, { recursive: true });

const options = {
  entryPoints: ["frontend/main.jsx"],
  bundle: true,
  minify: !watch,
  sourcemap: watch,
  outdir: output,
  entryNames: "app",
  assetNames: "[name]",
  loader: { ".woff2": "file", ".svg": "file" },
  define: { "process.env.NODE_ENV": JSON.stringify(watch ? "development" : "production") },
  logLevel: "info"
};

if (watch) {
  const buildContext = await context(options);
  await buildContext.watch();
  console.log("SentinelPay frontend watching for changes.");
} else {
  await build(options);
}
