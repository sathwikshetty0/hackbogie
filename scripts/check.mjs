import { chromium } from "playwright";
import sharp from "sharp";
import fs from "node:fs";
import assert from "node:assert/strict";
fs.mkdirSync("screenshots", { recursive: true });
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  for (const [width, height] of [
    ...(process.env.MOBILE_ONLY ? [] : [[1440, 900]]),
    [390, 844],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      reducedMotion: width < 600 ? "reduce" : "no-preference",
    });
    page.on("pageerror", (e) => console.error(e.message.slice(0, 200)));
    page.on("console", (m) => {
      if (m.type() === "error") console.error(m.text().slice(0, 240));
    });
    page.on("response", (r) => {
      if (r.status() >= 400) console.log(r.status(), r.url());
    });
    await page.goto(process.env.URL || "http://localhost:3017", {
      timeout: 120000,
    });
    await page.locator(".intro.done").waitFor({ state: "attached" });
    if (width > 600 && (await page.locator(".flatMode").count()))
      await page.locator("canvas").waitFor({ timeout: 90000 });
    await page.waitForTimeout(2300);
    console.log(await page.title(), await page.locator("canvas").count());
    for (const id of [
      "home",
      "train",
      "journey",
      "problems",
      "timeline",
      "evaluation",
      "prizes",
      "apply",
      "faq",
    ]) {
      if (id === "faq") {
        if (width < 600) await page.locator(".mobile").click();
        await page.locator("nav a").last().click();
      } else await page.locator("#" + id).evaluate((el) => el.scrollIntoView());
      await page.waitForTimeout(
        id === "timeline" || id === "prizes" ? 1600 : 600,
      );
      const file = "screenshots/" + width + id;
      await page.screenshot({ path: file + ".png" });
      await sharp(file + ".png")
        .resize(width > 600 ? 700 : 260)
        .toFile(file + ".jpg");
      const extent = await page.evaluate(() => document.body.scrollWidth);
      console.log(id, extent);
      assert.equal(extent, width);
    }
    await page.keyboard.press("Escape");
    await page.locator("#train").evaluate((el) => el.scrollIntoView());
    await page.locator(".coaches button").nth(1).click();
    await page.waitForTimeout(2100);
    assert.equal(await page.evaluate(() => location.hash), "#problems");

    await page.getByText("The tea-cup trail").click();
    await page.getByText("Plastic cups and wrappers").waitFor();
    console.log("reverse and coach navigation passed");
    await page.close();
  }
  const fallback = await browser.newPage();
  await fallback.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (...args) {
      return args[0] === "webgl2" ? null : original.apply(this, args);
    };
  });
  await fallback.goto(process.env.URL || "http://localhost:3017");
  await fallback.locator(".intro.done").waitFor({ state: "attached" });
  assert.equal(await fallback.locator("canvas").count(), 0);
  await fallback.getByText("Apply for Your Seat").first().click();
  await fallback.getByText("Team name").waitFor();
  console.log("WebGL unavailable fallback passed");
} finally {
  await browser.close();
}
