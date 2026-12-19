import { chromium } from "playwright";
import sharp from "sharp";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  for (const [width, height] of [
    [390, 844],
    [1900, 907],
  ]) {
    const mobile = width < 500;
    const p = await browser.newPage({
      viewport: { width, height },
      isMobile: mobile,
      hasTouch: mobile,
    });
    p.setDefaultTimeout(90000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => {
      if (m.type() === "error")
        errors.push(m.location().url + " " + m.text().slice(0, 200));
    });
    await p.goto(process.env.URL || "http://localhost:3017");
    await p.locator("canvas").waitFor();
    await p.waitForTimeout(1500);
    const save = async (name) => {
      const file = "screenshots/" + width + name;
      await p.screenshot({ path: file + ".png" });
      await sharp(file + ".png")
        .resize(mobile ? 300 : 810)
        .toFile(file + ".jpg");
      assert.equal(await p.evaluate(() => document.body.scrollWidth), width);
      console.log(file);
    };
    await save("start");
    for (const [name, ratio] of Object.entries({
      aisle: 0.429,
      seam: 0.457,
      bay: 0.488,
      side: 0.556,
      window: 0.573,
      train: 0.139,
    })) {
      if (name === "bay") await p.getByLabel("Hide content").click();
      await p.evaluate(
        (f) => scrollTo(0, document.querySelector("#apply").offsetTop * f),
        ratio,
      );
      await p.waitForTimeout(1100);
      await save(name);
      if (!mobile && ["aisle", "bay", "side"].includes(name)) {
        const data = await p.locator("canvas").screenshot({
          style:
            "header,.cue,.transport,.scene,.back:after{visibility:hidden!important}",
        });
        await sharp(data)
          .resize(1260)
          .webp({ quality: 89 })
          .toFile("screenshots/" + name + "-still.webp");
      }
    }
    await p.getByLabel("Show content").click();
    await p.getByLabel("Next scene").click();
    await p.waitForTimeout(1200);
    if (mobile) {
      await p.getByLabel("Menu", { exact: true }).tap();
      await p.locator("nav a").nth(1).tap();
      await p.getByRole("heading", { name: "Problem statements" }).waitFor();
      await p.waitForTimeout(600);
      await save("drawer");
    }
    if (errors.length) {
      console.log(errors);
      process.exitCode = 1;
    }
    await p.close();
  }
} finally {
  await browser.close();
}
