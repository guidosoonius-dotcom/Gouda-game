// Moments of a take side by side, to judge a movement by. Needs: npx vite --config scripts/moves/vite.config.mjs
//   node scripts/moves/sheet.cjs out.png take from to count [view] [cols] [width] [height]
const fs = require("node:fs");
const { chromium } = require("playwright");
(async () => {
  const jobs = process.argv.slice(2).join(" ").split(" + ").map((j) => j.trim().split(" "));
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const p = await b.newPage({ viewport: { width: 800, height: 600 } });
  p.on("pageerror", (e) => console.error("ERR", String(e).slice(0, 500)));
  await p.goto("http://127.0.0.1:3150/");
  await p.waitForFunction(() => window.ready, null, { timeout: 30000 });
  for (const [out, take, from, to, n, view = "side", cols = 8, w = 200, h = 250] of jobs) {
    const times = Array.from({ length: +n }, (_, i) => +from + ((+to - +from) * i) / Math.max(1, n - 1));
    const [log, png] = await p.evaluate(([a, t, v, c, w, h]) => [window.shoot(a, t, v, c, w, h), document.getElementById("c").toDataURL("image/png")], [take, times, view, +cols, +w, +h]);
    fs.writeFileSync(out, Buffer.from(png.split(",")[1], "base64"));
    console.log(out, log.map((l) => `${l.t}s x${l.x} ${l.note ?? ""}`).join(" | "));
  }
  await b.close();
})();
