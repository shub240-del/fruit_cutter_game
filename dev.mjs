import { spawn } from "node:child_process";
const args = process.argv
  .slice(2)
  .filter((x) => x !== "--strictPort")
  .map((x) => (x === "--host" ? "-H" : x));
spawn(process.execPath, ["node_modules/next/dist/bin/next", "dev", ...args], {
  stdio: "inherit",
});
