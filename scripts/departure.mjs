import { chromium } from "playwright";
import sharp from "sharp";
import assert from "node:assert/strict";
const b = await chromium.launch({
  channel: "chrome",
  args: ["--disable-webgl"],
});
try {
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
    [360, 740],
  ]) {
    const p = await b.newPage({
      viewport: { width, height },
      isMobile: width < 500,
      hasTouch: width < 500,
      reducedMotion: width === 360 ? "reduce" : "no-preference",
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.location().url + " " + m.text());
    });
    let release;
    const hold = new Promise((resolve) => (release = resolve));
    await p.route("**/station.webp", async (r) => {
      await hold;
      await r.continue();
    });
    await p.goto(process.env.URL || "http://localhost:3017", {
      waitUntil: "domcontentloaded",
      timeout: 90000,
    });
    await p.getByText("50%").waitFor();
    await p.waitForTimeout(1500);
    const screenshot = async (name) => {
      const file = "screenshots/" + width + name;
      await p.screenshot({ path: file + ".png" });
      await sharp(file + ".png")
        .resize(width > 600 ? 795 : 300)
        .toFile(file + ".jpg");
    };
    await screenshot("loading");
    if (width === 360) {
      await p.getByText("Punch your ticket").tap();
      await p.locator(".intro.waiting").waitFor();
      await p.getByText("Ticket punched").waitFor();
    }
    release();
    if (width === 390) {
      await p.getByText("Punch to board").tap();
      await p.locator(".intro.punched").waitFor();
    }
    await p
      .locator(".intro.done")
      .waitFor({ state: "attached", timeout: 8000 });
    await p.getByText("About the hackathon").click();
    await p.getByText("Replay intro").click();
    await p.getByText("Punch to board").waitFor();
    if (width === 1440) {
      await p.waitForTimeout(1120);
      await screenshot("ready");
      await p.keyboard.press("Escape");
    } else await p.getByText("Skip intro").click();
    await p.locator(".intro.done").waitFor({ state: "attached" });
    await p.getByText("About the hackathon").click();
    await p.locator("dialog[open]").waitFor();
    assert.deepEqual(errors, []);
    console.log("Passed", width);
    await p.close();
  }
} finally {
  await b.close();
}
