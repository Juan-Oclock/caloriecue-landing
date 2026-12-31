import assert from "node:assert/strict";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { changedPaths, snapshot, submit } from "./lib/indexnow";

async function main() {
  const [mode, ...paths] = process.argv.slice(2);
  const current = await snapshot();
  console.log(Object.keys(current).length + " public pages");
  if (mode === "--sync") {
    assert(process.env.GITHUB_ACTIONS === "true" && process.env.GITHUB_REF === "refs/heads/main");
    const file = ".indexnow/pages.json";
    const previous = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : null;
    const delta = changedPaths(previous, current);
    if (!previous) console.log("Seeding baseline without replaying existing URLs.");
    if (previous && !delta.length) return console.log("No changes to submit.");
    await submit(delta);
    mkdirSync(".indexnow", { recursive: true });
    writeFileSync(file, JSON.stringify(current));
    if (process.env.GITHUB_OUTPUT) writeFileSync(process.env.GITHUB_OUTPUT, "updated=true\n", { flag: "a" });
    return;
  }
  assert(mode === undefined || mode === "--dry-run" || mode === "--send", "Use --dry-run or --send");
  for (const path of paths) assert(Object.hasOwn(current, path), "Not a current canonical path: " + path);
  if (mode === "--send") {
    assert(paths.length, "Specify the changed paths to send");
    await submit(paths);
  } else {
    console.log("Dry run. No notifications sent.", paths.length ? paths : Object.keys(current).sort());
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
