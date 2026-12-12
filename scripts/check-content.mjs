// Lists every fill-in left from the Content Document. Launch when this prints nothing.
// Usage: npm run check:content
import fs from "node:fs";
import path from "node:path";

const roots = ["content", "src"];
const re = /\[(ADD|CHECK)[^\]]*\]|<Fill>[^<]*<\/Fill>|<FillBlock>[^<]*<\/FillBlock>/g;
let count = 0;
function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(mdx?|tsx?)$/.test(e.name) && !p.endsWith("Fill.tsx") && !p.endsWith("fills.ts") && !p.includes("check-content")) {
      fs.readFileSync(p, "utf8").split("\n").forEach((line, i) => {
        for (const m of line.matchAll(re)) {
          count++;
          console.log(`${p}:${i + 1}  ${m[0]}`);
        }
      });
    }
  }
}
roots.forEach(walk);
const env = ["NEXT_PUBLIC_SITE_URL", "NEXT_PUBLIC_CONTACT_EMAIL", "NEXT_PUBLIC_LINKEDIN_URL"].filter((k) => !process.env[k]);
if (env.length) console.log(`\nNot set in this environment: ${env.join(", ")}`);
console.log(`\n${count} fill-in(s) left.`);
process.exit(count || env.length ? 1 : 0);
