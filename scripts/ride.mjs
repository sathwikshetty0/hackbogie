import { chromium } from "playwright";
import assert from "node:assert/strict";
import sharp from "sharp";
import fs from "node:fs";
fs.mkdirSync("screenshots", { recursive: true });
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  p.setDefaultTimeout(90000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 100));
  });
  await p.goto(process.env.URL || "http://localhost:3017");
  await p.locator("canvas").waitFor();
  await p.waitForTimeout(1600);
  const screenshot = async (name) => {
    const file = "screenshots/" + name;
    await p.screenshot({ path: file + ".png" });
    await sharp(file + ".png")
      .resize(700)
      .toFile(file + ".jpg");
  };
  await screenshot("station");
  await p.getByText("Start the ride").click();
  await p.waitForFunction(() => scrollY > 120);
  await p.getByLabel("Pause ride").click();
  await p.waitForTimeout(500);
  const y = await p.evaluate(() => scrollY);
  await p.waitForTimeout(600);
  assert.equal(await p.evaluate(() => scrollY), y);
  console.log("paused", y);
  await p.getByLabel("Play ride").click();
  for (const [name, value] of Object.entries({
    aisle: 0.425,
    dawn: 0.566,
    viaduct: 0.721,
    express: 0.853,
  })) {
    await p.waitForFunction(
      (f) => scrollY / document.querySelector("#apply").offsetTop >= f,
      value,
    );
    console.log(
      name,
      await p.evaluate(
        () => scrollY / document.querySelector("#apply").offsetTop,
      ),
    );
    await screenshot(name);
  }
  await p.waitForFunction(
    () =>
      !document.body.classList.contains("cinema") &&
      scrollY >= document.querySelector("#apply").offsetTop - 1,
  );
  await p.locator(".cue a").click();
  await p.getByText("Team name").waitFor();
  console.log("Reached registration", errors);
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
