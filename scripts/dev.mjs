import { spawn } from "node:child_process";

const commands = [
  { name: "Frontend", args: ["scripts/build.mjs", "--watch"] },
  { name: "API", args: ["--watch-path=backend", "backend/server.js"] }
];

const children = commands.map(({ name, args }) => {
  const child = spawn(process.execPath, args, { stdio: "inherit", env: process.env });
  child.on("error", (error) => {
    console.error(`${name} process failed:`, error);
    shutdown(1);
  });
  child.on("exit", (code) => {
    if (!shuttingDown) shutdown(code || 0);
  });
  return child;
});

let shuttingDown = false;

function shutdown(code = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of children) {
    if (child.exitCode === null && !child.killed) child.kill();
  }
  process.exitCode = code;
}

process.on("SIGINT", () => shutdown(0));
process.on("SIGTERM", () => shutdown(0));
