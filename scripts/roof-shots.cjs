/* eslint-disable */
// Dev tool: screenshots of "Over de daken". BASE_URL=http://localhost:3000 node scripts/roof-shots.cjs
const path = require("node:path");
const fs = require("node:fs");
const { chromium } = require("playwright");

const OUT = path.join(__dirname, "..", "test-results");
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const errors = [];
  const base = process.env.BASE_URL || "http://localhost:3000";
  // dev-only shortcuts: ?roof=1 opens the run, ?x= and ?dz= start further along, so many metres below the ridge
  const open = async (query) => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
    page.on("pageerror", (e) => errors.push(String(e).slice(0, 400)));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text().slice(0, 400)));
    await page.goto(`${base}/?roof=1${query}`);
    await page.getByRole("button", { name: /Het dak op/i }).waitFor({ timeout: 40000 });
    await page.waitForTimeout(2500);
    return page;
  };
  const shots = [
    ["31-daken-nok", "&x=3&dz=0.1", 0.45], ["32-daken-donker", "&x=20&dz=1.8", 0.45], ["33-daken-goot", "&x=36&dz=4.9", 0.45],
    ["34-daken-plat", "&x=55&dz=0.2", 1], ["35-daken-ladder", "&x=68&dz=1.3", 0.45], ["36-daken-sprint", "&x=91&dz=0.4", 1],
  ];
  const first = await open("");
  await first.screenshot({ path: path.join(OUT, "30-daken-intro.png") });
  const play = async ([name, query, pull]) => {
    const page = await open(query);
    await page.getByRole("button", { name: /Het dak op/i }).click({ timeout: 90000 });
    // the thumb: a small pull sneaks, a long one runs
    await page.mouse.move(195, 600);
    await page.mouse.down();
    await page.mouse.move(195, 600 - 84 * pull, { steps: 4 });
    await page.waitForTimeout(2200);
    await page.screenshot({ path: path.join(OUT, `${name}.png`) });
    await page.close();
  };
  // two at a time: each of them draws in software here
  for (let i = 0; i < shots.length; i += 2) await Promise.all(shots.slice(i, i + 2).map(play));
  console.log(errors.length ? "ERRORS:\n" + errors.join("\n") : "roof shots ok");
  await browser.close();
})();
