import { writeFileSync } from "node:fs";
import { GET } from "../src/app/onejuan-guides.json/route";

async function main() {
  const data = await GET().json();
  if (!data.guides.length) throw Error("No published guides");
  writeFileSync(
    "supabase/functions/onejuan-blog/guides.json",
    JSON.stringify(data, null, 2) + "\n",
  );
  console.log(
    "Generated public CalorieCue metadata for",
    data.guides.length,
    "guides",
  );
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
