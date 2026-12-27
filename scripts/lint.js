import fs from "node:fs";
import path from "node:path";
import { transform } from "esbuild";

const SKIP_DIRS = new Set(["node_modules", "dist", ".git"]);
const ROOTS = ["server.js", "vite.config.js", "vitest.config.js", "backend/src", "frontend/src", "scripts"];

function collectFiles(target, out) {
  if (!fs.existsSync(target)) return;
  const stat = fs.statSync(target);
  if (stat.isFile()) {
    if (target.endsWith(".js") || target.endsWith(".jsx")) {
      out.push(target);
    }
    return;
  }
  for (const entry of fs.readdirSync(target, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;
    collectFiles(path.join(target, entry.name), out);
  }
}

async function run() {
  const files = [];
  for (const root of ROOTS) {
    collectFiles(root, files);
  }
  files.sort();

  const errors = [];
  for (const file of files) {
    const code = fs.readFileSync(file, "utf8");
    const loader = file.endsWith(".jsx") ? "jsx" : "js";
    try {
      await transform(code, {
        loader,
        sourcefile: file,
        target: "esnext",
        format: "esm",
      });
    } catch (error) {
      errors.push({ file, message: error instanceof Error ? error.message : String(error) });
    }
  }

  if (errors.length > 0) {
    console.error(`Lint failed with ${errors.length} syntax error(s):`);
    for (const err of errors) {
      console.error(`- ${err.file}: ${err.message}`);
    }
    process.exit(1);
  }

  console.log(`JavaScript syntax check passed for ${files.length} files.`);
}

run().catch((error) => {
  console.error("Lint runner failed:", error);
  process.exit(1);
});
