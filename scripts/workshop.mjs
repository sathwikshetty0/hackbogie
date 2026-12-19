import { chromium } from "playwright";
import sharp from "sharp";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  for (const width of [1366, 390]) {
    const page = await browser.newPage({
      viewport: { width, height: width === 390 ? 844 : 768 },
      isMobile: width === 390,
      hasTouch: width === 390,
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.setDefaultTimeout(80000);
    await page.goto(process.env.URL || "http://localhost:3017");
    await page.locator(".intro.done").waitFor({ state: "attached" });
    await page.evaluate(() =>
      scrollTo(0, document.querySelector("#apply").offsetTop * 0.429),
    );
    await page.locator("canvas").waitFor();
    await page.waitForTimeout(1200);
    const save = async (name) =>
      sharp(await page.screenshot())
        .resize(width === 390 ? 320 : 880)
        .toFile("screenshots/" + width + name + ".jpg");
    await save("workLink");
    await page.getByText("Inside the hackathon").click();
    await page.waitForFunction(
      () =>
        Math.abs(scrollY / document.querySelector("#apply").offsetTop - 0.489) <
        0.002,
    );
    await page.waitForTimeout(1800);
    await save("workshop");
    assert.equal(await page.evaluate(() => document.body.scrollWidth), width);
    const shot = () =>
      page
        .locator("canvas")
        .screenshot({
          style:
            "header,.cue,.transport,.scene,.back:after{visibility:hidden!important}",
        });
    const first = await shot();
    if (width === 1366)
      await sharp(first)
        .webp({ quality: 91 })
        .toFile("screenshots/builders.webp");
    await page.waitForTimeout(600);
    assert.ok(!first.equals(await shot()));
    assert.deepEqual(errors, []);
    console.log(width, "on-board animation passed");
    await page.close();
  }
} finally {
  await browser.close();
}
