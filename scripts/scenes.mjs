import { chromium } from "playwright";
import sharp from "sharp";
import fs from "node:fs";
import assert from "node:assert/strict";
const cases = JSON.parse(fs.readFileSync("src/lib/briefs.json", "utf8"));
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const url = process.env.URL || "http://localhost:3017";
fs.mkdirSync("public/cases", { recursive: true });
fs.mkdirSync("screenshots", { recursive: true });
try {
  const p = await b.newPage({ viewport: { width: 1320, height: 850 } });
  await p.emulateMedia({ reducedMotion: "reduce" });
  p.setDefaultTimeout(45000);
  const errors = [];
  p.on("pageerror", (e) => {
    errors.push(e.message);
    console.log(e.message);
  });
  p.on("console", (m) => {
    if (m.type() === "error" && !m.text().includes("404"))
      console.log(m.text().slice(0, 200));
  });
  await p.goto(url + "/problems?case=R1");
  const cards = [];
  for (const [i, c] of cases.entries()) {
    if (i) await p.getByLabel("Next problem").click();
    await p.getByRole("heading", { name: c.title, exact: true }).waitFor();
    await p.locator(".scenePin").nth(1).waitFor();
    await p.waitForTimeout(750);
    const canvas = p.locator(".model canvas");
    const buf = await canvas.screenshot({
      animations: "disabled",
      style: ".model button,.model span{opacity:0!important}",
    });
    const file = "public/cases/" + c.id + ".webp";
    await sharp(buf)
      .resize(600, 375, { fit: "contain", background: "#0a203b" })
      .webp({ quality: 90 })
      .toFile(file);
    cards.push({
      input: await sharp(file).resize(238, 150).toBuffer(),
      left: (i % 4) * 240,
      top: Math.floor(i / 4) * 152,
    });
    if (i === 0)
      await sharp(await p.screenshot())
        .resize(860)
        .toFile("screenshots/case.jpg");
    await p.locator(".scenePin").first().click();
    assert.equal(
      await p
        .locator(".sceneNotes button")
        .first()
        .getAttribute("aria-pressed"),
      "true",
    );
    await p.locator(".sceneNotes button").nth(1).click();
    assert.equal(
      await p.locator(".scenePin").nth(1).getAttribute("aria-pressed"),
      "true",
    );
    assert.equal(await p.locator(".definition>div").count(), 6);
    await p.getByLabel("Next story part").click();
    await p.getByText("Your move", { exact: true }).waitFor();
    await p.getByText("Play story").click();
    await p.getByText("Pause", { exact: true }).click();
    console.log(c.id);
  }
  await sharp({
    create: { width: 960, height: 608, channels: 3, background: "black" },
  })
    .composite(cards)
    .jpeg()
    .toFile("screenshots/models.jpg");
  await p.setViewportSize({ width: 390, height: 844 });
  await p.getByText("All problems").click();
  assert.equal(await p.locator(".caseGrid button").count(), 16);
  await p.getByText("The tea-cup trail").click();
  await p.locator(".scenePin").nth(1).waitFor();
  await p.waitForTimeout(900);
  await sharp(await p.screenshot({ fullPage: true }))
    .resize(320)
    .toFile("screenshots/casem.jpg");
  assert.equal(await p.evaluate(() => document.body.scrollWidth), 390);
  await p.locator(".caseText summary").nth(1).click();
  assert.equal(
    await p.locator(".caseText details").nth(1).locator("p").count(),
    3,
  );
  await p.getByText("Apply with S2").click();
  await p.locator("[name=team]").waitFor();
  await p.emulateMedia({ reducedMotion: "no-preference" });
  await p.goto(url + "/problems?case=G2");
  await p.getByText("Play story").click();
  await p.getByText("The twist", { exact: true }).waitFor({ timeout: 14000 });
  await p.getByText("Your move", { exact: true }).waitFor({ timeout: 14000 });
  await p.getByText("Play story").waitFor({ timeout: 13000 });
  console.log("Three-part playback passed");
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
