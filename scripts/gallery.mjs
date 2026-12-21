import { chromium, webkit, devices } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
import sharp from "sharp";
const briefs = JSON.parse(fs.readFileSync("./src/lib/briefs.json", "utf8"));
const url = process.env.URL || "http://localhost:3017";
for (const ios of [false, true]) {
  const b = ios
    ? await webkit.launch()
    : await chromium.launch({
        channel: "chrome",
        args: ["--enable-unsafe-swiftshader"],
      });
  try {
    const p = await b.newPage(
      ios ? devices["iPhone 13"] : { viewport: { width: 1360, height: 920 } },
    );
    const errors = [];
    p.on("pageerror", (e) => {
      console.log(e.message);
      errors.push(e.message);
    });
    p.setDefaultTimeout(40000);
    await p.goto(url + "/problems?case=R1");
    const capture = async (name) =>
      sharp(await p.screenshot())
        .resize(ios ? 335 : 875)
        .toFile("screenshots/" + name + (ios ? "Phone" : "Desktop") + ".jpg");
    for (const [i, item] of (ios ? briefs.slice(0, 1) : briefs).entries()) {
      if (i) await p.getByLabel("Next problem").click();
      await p.getByRole("heading", { name: item.title, exact: true }).waitFor();
      await p.locator(".model canvas").waitFor();
      await p.locator(".scenePin").first().waitFor();
      if (i === 0 || item.id === "G2") {
        await p.waitForTimeout(950);
        await capture("scene" + item.id);
        await p.getByLabel("Zoom in").click();
        await p.getByLabel("Zoom out").click();
      }
      for (let k = 1; k <= 3; k++) {
        await p.getByLabel("View illustration " + k).click();
        const pic = p.locator(".casePhoto img");
        await pic.evaluate((el) => el.decode());
        assert.equal(
          await pic.getAttribute("src"),
          "/field/" + item.id + "-" + k + ".webp",
        );
        if (i === 0 && k === 2) {
          await p.waitForTimeout(450);
          await capture("example");
        }
      }
      await p.locator(".fieldStrip button").first().click();
      assert.equal(await p.locator(".casePhoto").count(), 0);
      assert.equal(
        await p.evaluate(() => document.body.scrollWidth - innerWidth),
        0,
      );
      console.log(item.id);
    }
    await p.evaluate(() => {
      window.fast = true;
    });
    const start = Date.now();
    await p.getByRole("link", { name: /Apply with/ }).click();
    await p.locator("[name=team]").waitFor();
    console.log("Apply time", Date.now() - start, ios);
    assert.ok(await p.evaluate(() => window.fast));
    assert.deepEqual(errors, []);
  } finally {
    await b.close();
  }
}
