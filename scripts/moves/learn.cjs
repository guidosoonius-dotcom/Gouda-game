// Prints the waves of our recorded walk and run. Needs: npx vite --config scripts/moves/vite.config.mjs
const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const p = await b.newPage();
  p.on("pageerror", (e) => console.error(String(e).slice(0, 400)));
  await p.goto("http://127.0.0.1:3150/learn.html");
  await p.waitForFunction(() => window.ready, null, { timeout: 30000 });
  const l = await p.evaluate(() => window.learned);
  for (const [name, w] of Object.entries(l)) console.log(`${name}: {\n${Object.entries(w).map(([k, v]) => `  ${k}: [${v.join(", ")}],`).join("\n")}\n},`);
  await b.close();
})();
