/**
 * Frees port 3000 and removes stale Next.js dev lock before starting the server.
 */
import { execSync } from "node:child_process";
import { existsSync, unlinkSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const lockPath = join(root, ".next", "dev", "lock");
const port = process.env.PORT ?? "3000";

try {
  const output = execSync(`lsof -nP -iTCP:${port} -sTCP:LISTEN -t`, {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
  }).trim();

  if (output) {
    for (const pid of output.split("\n").filter(Boolean)) {
      try {
        process.kill(Number(pid), "SIGTERM");
      } catch {
        // already exited
      }
    }
    execSync("sleep 0.8", { stdio: "ignore" });
    try {
      const remaining = execSync(`lsof -nP -iTCP:${port} -sTCP:LISTEN -t`, {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
      }).trim();
      for (const pid of remaining.split("\n").filter(Boolean)) {
        try {
          process.kill(Number(pid), "SIGKILL");
        } catch {
          // already exited
        }
      }
    } catch {
      // port is free
    }
  }
} catch {
  // nothing listening on the port
}

if (existsSync(lockPath)) {
  unlinkSync(lockPath);
}
