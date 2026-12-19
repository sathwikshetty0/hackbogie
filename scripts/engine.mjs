import { chromium } from "playwright";
import sharp from "sharp";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  for (const width of [1440, 390]) {
    const p = await browser.newPage({
      viewport: { width, height: width === 390 ? 844 : 900 },
      isMobile: width === 390,
      hasTouch: width === 390,
      reducedMotion: "no-preference",
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => {
      if (m.type() === "error") console.log(m.text().slice(0, 250));
    });
    p.setDefaultTimeout(90000);
    await p.goto(process.env.URL || "http://localhost:3017");
    await p.locator(".intro.done").waitFor({ state: "attached" });
    await p.locator("canvas").waitFor();
    await p.waitForTimeout(2100);
    for (const [name, f] of Object.entries(
      width === 390
        ? { cab: 0 }
        : { cab: 0, expressSide: 0.182, expressBridge: 0.74, nose: 0.857 },
    )) {
      if (f)
        await p.evaluate(
          (f) => scrollTo(0, document.querySelector("#apply").offsetTop * f),
          f,
        );
      await p.waitForTimeout(1100);
      const buf = await p.screenshot();
      await sharp(buf)
        .resize(width === 390 ? 350 : 1000)
        .toFile("screenshots/" + width + name + ".jpg");
      assert.equal(await p.evaluate(() => document.body.scrollWidth), width);
      if (process.env.RENDER_STILLS && name !== "expressSide") {
        const path =
          name === "cab"
            ? width === 390
              ? "engine-mobile"
              : "engine"
            : name === "nose"
              ? "express"
              : "viaduct";
        const shot = await p
          .locator("canvas")
          .screenshot({
            style:
              "header,.transport,.cue,.story,.back:after,.headwind,.daybreak,nextjs-portal{visibility:hidden!important}",
          });
        await sharp(shot)
          .webp({ quality: 93 })
          .toFile("public/" + path + ".webp");
      }
      console.log(width, name);
    }
    assert.deepEqual(errors, []);
    await p.close();
  }
} finally {
  await browser.close();
}
