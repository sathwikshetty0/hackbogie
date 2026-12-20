import { webkit, chromium, devices } from "playwright";
import assert from "node:assert/strict";
import sharp from "sharp";
const android = process.env.ANDROID === "1";
const browser = android
  ? await chromium.launch({
      channel: "chrome",
      args: ["--enable-unsafe-swiftshader"],
    })
  : await webkit.launch();
try {
  const p = await browser.newPage({
    ...devices[android ? "Pixel 5" : "iPhone 13"],
    reducedMotion: "no-preference",
  });
  const errors = [];
  p.on("pageerror", (e) => {
    console.log(e.message);
    errors.push(e.message);
  });
  p.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(0, 260));
  });
  p.setDefaultTimeout(60000);
  await p.addInitScript(() => {
    Object.defineProperty(navigator, "hardwareConcurrency", { value: 4 });
    window.framesDrawn = 0;
    const proto = WebGL2RenderingContext.prototype;
    const draw = proto.drawElementsInstanced;
    proto.drawElementsInstanced = function (...args) {
      if (this.canvas.isConnected) window.framesDrawn++;
      return draw.apply(this, args);
    };
  });
  await p.goto(process.env.URL || "http://localhost:3017");
  await p.locator(".intro.done").waitFor({ state: "attached" });
  await p.waitForFunction(() => window.framesDrawn > 0);
  for (const [name, f] of Object.entries({
    cab: 0,
    platform: 0.15,
    boarding: 0.234,
    aisle: 0.426,
    team: 0.489,
    sunrise: 4 / 7,
    bridge: 5 / 7,
    return: 0.182,
  })) {
    const draws = await p.evaluate((f) => {
      scrollTo(0, document.querySelector("#apply").offsetTop * f);
      return window.framesDrawn;
    }, f);
    await p.waitForFunction((n) => window.framesDrawn > n + 120, draws);
    await p.waitForTimeout(600);
    const [resolution, overflow] = await p.evaluate(() => {
      const canvas = document.querySelector("canvas");
      return [
        canvas.width / canvas.clientWidth,
        document.body.scrollWidth - innerWidth,
      ];
    });
    assert.ok(resolution >= 1.5, "High-density mobile canvas");
    assert.ok(overflow <= 1, "Viewport should not scroll horizontally");
    await sharp(await p.screenshot())
      .resize(295)
      .toFile("screenshots/" + (android ? "android-" : "ios-") + name + ".jpg");
    console.log(name, await p.evaluate(() => [scrollY, window.framesDrawn]));
  }
  const loss = await p.evaluate(() => {
    const gl = document.querySelector("canvas").getContext("webgl2");
    const ext = gl.getExtension("WEBGL_lose_context");
    if (!ext) return null;
    ext.loseContext();
    setTimeout(() => ext.restoreContext(), 500);
    return window.framesDrawn;
  });
  if (loss !== null) {
    await p.waitForTimeout(5400);
    await p.waitForFunction((n) => window.framesDrawn > n + 120, loss);
    assert.equal(await p.locator("canvas").count(), 1);
    console.log("restored");
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
