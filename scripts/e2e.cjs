/* eslint-disable */
// End-to-end walk through chapter 1 at iPhone size. Usage:
//   npm run build && npm run test:e2e            (starts `next start` itself)
//   BASE_URL=http://localhost:3000 npm run test:e2e   (against a running dev server)
// Screenshots land in test-results/. Exits non-zero on the first failed expectation.
const { spawn } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");

const OUT = path.join(__dirname, "..", "test-results");
const PORT = 3111;
const SOLUTIONS = {
  27: { a: [0, 0, 0, 2, 3], b: [2, 0, 0, 2, 2], c: [2, 2, 1, 1, 2], d: [0, 3, 1, 1, 3], e: [3, 3, 0, 1, 1] },
  28: { a: [0, 0, 0, 2, 3], b: [2, 0, 1, 2, 3], c: [2, 2, 0, 2, 2], d: [4, 2, 0, 1, 3], e: [0, 3, 1, 1, 2], f: [0, 4, 1, 1, 3], g: [3, 4, 0, 1, 1] },
};

async function waitForServer(url) {
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(url);
      if (r.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error("server did not start");
}

async function packCrate(page, crateNo) {
  await page.waitForSelector(`[data-crate="${crateNo}"]`);
  await page.waitForTimeout(600);
  for (const [id, [col, row, rot, w, h]] of Object.entries(SOLUTIONS[crateNo])) {
    const tray = page.locator(`[data-piece="${id}"]`);
    if (Number(await tray.getAttribute("data-rot")) !== rot) {
      await tray.click();
      await page.waitForTimeout(120);
    }
    const from = await tray.boundingBox();
    const crate = page.locator(`[data-crate="${crateNo}"]`);
    const box = await crate.boundingBox();
    const cell = Number(await crate.getAttribute("data-cell"));
    const cw = rot ? h : w;
    const chh = rot ? w : h;
    await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + (col + cw / 2) * cell, box.y + (row + chh / 2) * cell, { steps: 8 });
    await page.waitForTimeout(60);
    if (process.env.SHOT_DRAG === `${crateNo}${id}`) await page.screenshot({ path: path.join(OUT, "04b-slepen.png") });
    await page.mouse.up();
    await page.waitForTimeout(140);
  }
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  let server;
  let base = process.env.BASE_URL;
  if (!base) {
    // Start next directly (not through npx), so that kill() really stops the server afterwards.
    server = spawn(process.execPath, [require.resolve("next/dist/bin/next"), "start", "-p", String(PORT)], {
      cwd: path.join(__dirname, ".."),
      stdio: "ignore",
    });
    base = `http://localhost:${PORT}`;
  }
  const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  let failed = false;
  try {
    await waitForServer(base);
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    const shot = (name) => page.screenshot({ path: path.join(OUT, `${name}.png`) });
    const expectText = async (text) => {
      await page.getByText(text, { exact: false }).first().waitFor({ timeout: 15000 });
    };
    /** A scene at home: tap the typed slip to finish it, then the button underneath. */
    const passScene = async (button, name) => {
      await page.waitForTimeout(600);
      await page.locator("p.font-type").first().click();
      await page.waitForTimeout(900);
      if (name) await shot(name);
      await page.getByRole("button", { name: new RegExp(button, "i") }).last().click();
      await page.waitForTimeout(700);
    };
    /** Every scene at home waiting over the map (after progress was set by hand), the Bert choice included. */
    /** "In je tas gestopt" over the map: go on without opening the satchel. */
    const passReveal = async () => {
      await page.waitForTimeout(500);
      const reveal = page.getByRole("dialog", { name: "In je tas gestopt" });
      if (await reveal.isVisible().catch(() => false)) {
        await reveal.getByRole("button", { name: /Verder/i }).click();
        await page.waitForTimeout(500);
      }
    };
    const passScenes = async (shotName) => {
      for (let i = 0; i < 8; i++) {
        const open = await page.getByText(/Thuis aan de Gouwe|Gouda, 2026/).first().isVisible().catch(() => false);
        if (!open) return passReveal();
        await page.waitForTimeout(500);
        await page.locator("p.font-type").first().click();
        await page.waitForTimeout(900);
        const choice = page.getByRole("button", { name: /Zeg niets/i });
        if (await choice.isVisible().catch(() => false)) {
          if (shotName) await shot(shotName);
          await choice.click();
        } else {
          await page.getByRole("button", { name: /^(Verder|Open de kaart|Sluit de tas)/i }).last().click();
        }
        await page.waitForTimeout(900);
      }
    };

    await page.goto(base);
    await expectText("aan de Gouwe");
    await page.waitForTimeout(1500);
    await shot("01-titel");

    await page.getByRole("button", { name: /Speel thuis/i }).click();
    // the first time: boy or girl, then the pupil in 2026 opens the courier's bag
    await expectText("Wie ben jij?");
    await shot("01b-wie-ben-jij");
    await page.getByRole("button", { name: /Een meisje/i }).click();
    // once, before the prologue: how the game works
    await expectText("Zo werkt het");
    await page.waitForTimeout(600);
    await shot("01b2-zo-werkt-het");
    await page.getByRole("button", { name: /Open de tas/i }).click();
    await expectText("Gouda, 2026");
    await passScene("Open de kaart", "01c-proloog");
    await expectText("De Kisten van Sint-Jan");
    await page.waitForTimeout(2200);
    await shot("02-kaart");

    // during the map transition the old and new sheet can both be mounted for a moment
    await page.getByRole("button", { name: /Open het dossier/i }).last().click();
    await expectText("Dossier 01");
    await page.waitForTimeout(5200);
    await shot("03a-dossier-scene");
    // At home a then/now page without a real archive photograph is left out (no placeholders for players).
    await page.getByRole("button", { name: /Verder/i }).click();
    await expectText("Pak de panelen opnieuw in");
    await page.waitForTimeout(700);
    await shot("03c-opdracht");
    await page.getByRole("button", { name: /Aan het werk/i }).click();

    await page.waitForSelector('[data-crate="27"]');
    await page.waitForTimeout(900);
    await shot("04a-inpakken");
    await packCrate(page, 27);
    await page.waitForTimeout(900);
    await shot("04c-deksel");
    await packCrate(page, 28);
    await page.getByRole("button", { name: /De kisten zijn dicht/i }).waitFor({ timeout: 8000 });
    await shot("04d-klaar");
    await page.getByRole("button", { name: /De kisten zijn dicht/i }).click();

    await expectText("Geef je hem");
    await page.waitForTimeout(7000);
    await shot("05-dilemma");
    await page.getByRole("button", { name: /Bewaar het voor de glazen/i }).click();
    await expectText("De Koerier");
    await expectText("FICTIE");
    await page.waitForTimeout(2600);
    await shot("06-krant");
    await page.getByRole("button", { name: /Volgend adres/i }).click();
    // at home, after the first evening
    await expectText("Thuis aan de Gouwe · mei 1940");
    await passScene("Verder", "06b-thuis");

    // what went into the satchel, then the satchel itself, then the menu behind the gear
    await expectText("In je tas gestopt");
    await page.waitForTimeout(900);
    await shot("06c-in-je-tas");
    await page.getByRole("button", { name: /Bekijk in de tas/i }).click();
    await expectText("Tik op een stuk");
    await page.waitForTimeout(800);
    await shot("08-koerierstas");
    await page.getByRole("button", { name: /Sluit/i }).click();
    await page.waitForTimeout(500);
    await expectText("Drukinkt in het Donker");
    await page.waitForTimeout(1800);
    await shot("07-kaart-na-hoofdstuk-1");
    await page.getByRole("button", { name: "Menu", exact: true }).click();
    await expectText("Herstelcode");
    await page.waitForTimeout(600);
    await shot("08b-menu");

    // Chapter 2: dossier, the dilemma about Kees, then the rooftop run mounts and takes input.
    await page.getByRole("button", { name: /Sluit/i }).click();
    // during the map transition the old and new sheet can both be mounted for a moment
    await page.getByRole("button", { name: /Open het dossier/i }).last().click();
    await expectText("Dossier 02");
    await page.waitForTimeout(5500);
    await page.getByRole("button", { name: /Verder/i }).click();
    await expectText("Neem je Kees mee");
    await page.waitForTimeout(6500);
    await shot("09-dilemma-kees");
    await page.getByRole("button", { name: /Kees gaat mee/i }).click();
    await expectText("Over de daken naar de drukkerij");
    await expectText("sleutel van de kerkzolder");
    await page.getByRole("button", { name: /Het dak op/i }).click();
    await expectText("Kees gaat voorop");
    await page.getByRole("button", { name: /Het dak op/i }).click();
    await page.waitForSelector("canvas");
    // one thumb, anywhere on the screen: up is ahead
    await page.mouse.move(200, 560);
    await page.mouse.down();
    await page.mouse.move(200, 520, { steps: 4 });
    await page.waitForTimeout(1500);
    await expectText("Spertijd om acht uur");
    await expectText("Geluid");
    await shot("09-over-de-daken");
    await page.mouse.up();
    // A reload in the middle of a minigame brings the player back to its dossier (iOS discards
    // background tabs); from there the back arrow leads to the map.
    await page.goto(base);
    await expectText("Dossier 02");
    await page.getByRole("button", { name: /Terug naar de kaart/i }).click();

    // Chapter 4: dossier, the dilemma about Jaap, then the WebGL crossing mounts and takes input.
    await page.getByRole("button", { name: /Hoofdstuk 4/i }).click();
    // during the map transition the old and new sheet can both be mounted for a moment
    await page.getByRole("button", { name: /Open het dossier/i }).last().click();
    await expectText("Dossier 04");
    await page.waitForTimeout(5500);
    await shot("09a-dossier-4");
    await page.getByRole("button", { name: /Verder/i }).click();
    await expectText("Mag Jaap");
    await page.waitForTimeout(6500);
    await page.getByRole("button", { name: /Hij vaart mee/i }).click();
    await expectText("Roei naar de sluis");
    await page.getByRole("button", { name: /Naar de boot/i }).click();
    await expectText("Jaap roeit mee");
    await page.getByRole("button", { name: /Afvaren/i }).click();
    await page.waitForSelector("canvas");
    for (const key of ["ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight"]) {
      await page.keyboard.press(key);
      await page.waitForTimeout(450);
    }
    await expectText("NAAR DE SLUIS");
    await shot("09b-nachtvaart");

    // Chapter 5 and the epilogue: the bicycle run mounts; with all five chapters done the Markt opens.
    await page.goto(base);
    await page.evaluate(() => {
      const raw = JSON.parse(localStorage.getItem("koerier-aan-de-gouwe"));
      raw.state.completed = [1, 2, 3, 4];
      raw.state.view = "title";
      localStorage.setItem("koerier-aan-de-gouwe", JSON.stringify(raw));
    });
    await page.goto(base);
    await page.getByRole("button", { name: /thuis/i }).click();
    await page.waitForTimeout(1200);
    await passScenes("09c-thuis-bert");
    await expectText("Vluchtspoor bij het Station");
    // during the map transition the old and new sheet can both be mounted for a moment
    await page.getByRole("button", { name: /Open het dossier/i }).last().click();
    await expectText("Dossier 05");
    await page.waitForTimeout(6000);
    await page.getByRole("button", { name: /Verder/i }).click();
    await page.getByRole("button", { name: /Op de fiets/i }).click();
    await expectText("Stuur met links en rechts");
    await page.getByRole("button", { name: /Op de fiets/i }).click();
    await page.waitForSelector("canvas");
    await page.keyboard.press("Space");
    await expectText("Luchtalarm");
    await shot("10-vluchtspoor");
    await page.evaluate(() => {
      const raw = JSON.parse(localStorage.getItem("koerier-aan-de-gouwe"));
      raw.state.completed = [1, 2, 3, 4, 5, 7];
      raw.state.flags["ch5.puin"] = "zoeken";
      raw.state.view = "title";
      localStorage.setItem("koerier-aan-de-gouwe", JSON.stringify(raw));
    });
    await page.goto(base);
    await page.getByRole("button", { name: /thuis/i }).click();
    await page.waitForTimeout(1200);
    await passScenes();
    await page.getByRole("button", { name: /naar de Markt/i }).click();
    await expectText("Het is licht");
    await expectText("Wie er staan");
    await page.getByLabel("Brief aan later").fill("Vergeet niet hoe gewoon de mensen waren.");
    await shot("11-epiloog");
    await page.getByRole("button", { name: /Sluit het dossier/i }).click();
    // the pupil in 2026 closes the bag
    await expectText("Gouda, 2026");
    await passScene("Sluit de tas", "12-slot-2026");
    await expectText("HERLEES DE EPILOOG");

    if (errors.length) {
      failed = true;
      console.error("Console errors:\n" + errors.join("\n"));
    }
    console.log(failed ? "E2E FAILED" : "E2E OK: hoofdstuk 1 doorlopen, screenshots in test-results/");
  } catch (e) {
    failed = true;
    console.error("E2E FAILED:", e.message);
    try {
      const pages = browser.contexts()[0]?.pages() ?? [];
      if (pages[0]) await pages[0].screenshot({ path: path.join(OUT, "FAILED.png") });
    } catch {}
  } finally {
    await browser.close();
    if (server) server.kill();
    process.exit(failed ? 1 : 0);
  }
})();
