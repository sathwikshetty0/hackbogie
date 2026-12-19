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
    });
    const errors = [];
    p.on("pageerror", (e) => {
      errors.push(e.message);
      console.log(e.message);
    });
    p.setDefaultTimeout(90000);
    await p.goto(process.env.URL || "http://localhost:3017");
    await p.locator(".intro.done").waitFor({ state: "attached" });
    await p.locator("canvas").waitFor();
    await p.waitForTimeout(2400);
    for (const [name, f] of Object.entries({
      engine: 0,
      full: 0.428,
      hack: 0.489,
      daybreak: 0.571,
      overpass: 0.742,
    })) {
      if (f)
        await p.evaluate(
          (f) => scrollTo(0, document.querySelector("#apply").offsetTop * f),
          f,
        );
      await p.waitForTimeout(1300);
      const buf = await p.screenshot();
      await sharp(buf)
        .resize(width === 390 ? 300 : 820)
        .toFile("screenshots/" + width + name + ".jpg");
      assert.equal(await p.evaluate(() => document.body.scrollWidth), width);
      console.log(width, name);
      if (width > 500 && ["full", "hack", "daybreak"].includes(name)) {
        const still = await p
          .locator("canvas")
          .screenshot({
            style:
              "header,.cue,.transport,.scene,.back:after{visibility:hidden!important}",
          });
        await sharp(still)
          .webp({ quality: 91 })
          .toFile("screenshots/" + name + ".webp");
      }
    }
    assert.deepEqual(errors, []);
    await p.close();
  }
} finally {
  await browser.close();
}
