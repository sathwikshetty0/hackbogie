import { chromium } from "playwright";
import sharp from "sharp";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  await Promise.all(
    [390, 1440].map(async (width) => {
      const page = await browser.newPage({
        viewport: { width, height: width === 390 ? 844 : 900 },
        isMobile: width === 390,
      });
      let errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.setDefaultTimeout(90000);
      await page.goto(process.env.URL || "http://localhost:3017");
      await page.locator(".intro.done").waitFor({ state: "attached" });
      await page.locator("canvas").waitFor();
      await page.addStyleTag({
        content:
          "header,.transport,.cue,.story,.back:after,.headwind,.daybreak,nextjs-portal{visibility:hidden!important}",
      });
      for (const [name, f] of Object.entries({
        platform: 0.142,
        waiting: 0.182,
        before: 0.234,
        after: 0.247,
        inside: 0.426,
        reverse: 0.182,
      })) {
        await page.evaluate(
          (f) => scrollTo(0, document.querySelector("#apply").offsetTop * f),
          f,
        );
        await page.waitForTimeout(1600);
        const shot = await page.screenshot();
        await sharp(shot)
          .resize(width === 390 ? 300 : 770)
          .toFile("screenshots/" + width + name + ".jpg");
        if (width === 1440 && name === "waiting")
          await sharp(shot)
            .webp({ quality: 93 })
            .toFile("screenshots/crowd.webp");
        console.log(width, name);
      }
      assert.deepEqual(errors, []);
      await page.close();
    }),
  );
} finally {
  await browser.close();
}
