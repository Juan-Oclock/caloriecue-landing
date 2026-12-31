import assert from "node:assert/strict";
import { snapshot } from "../src/lib/seo-publications";
import { submit } from "./lib/indexnow";

async function main() {
  const [mode, ...paths] = process.argv.slice(2);
  const current = await snapshot();
  console.log(Object.keys(current).length + " public pages");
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
