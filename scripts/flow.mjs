import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
const p = await b.newPage({ viewport: { width: 390, height: 844 } });
const url = process.env.URL || "http://localhost:3017";
p.on("pageerror", (e) => console.error(e.message));
p.on("console", (m) => {
  if (m.type() === "error") console.error(m.text().slice(0, 220));
});
const button = (name) => p.getByRole("button", { name, exact: true }).click();
try {
  await p.goto(url + "/admin");
  await p
    .locator("summary")
    .filter({ hasText: "Sample Express" })
    .first()
    .click();
  const downloaded = p.waitForEvent("download");
  await button("Download event pass PDF");
  const file = await downloaded;
  await file.saveAs("screenshots/demo.pdf");
  console.log("PDF downloaded");
  const { default: QR } = await import("qrcode");
  await p.locator("input[type=file]").setInputFiles({
    name: "demo.png",
    mimeType: "image/png",
    buffer: await QR.toBuffer("SAMPLE-ONLY"),
  });
  await p.getByText(/Checked in/).waitFor();
  console.log("QR passed");
  await p.goto(url);
  await p.getByText("Start the ride").click();
  await p.waitForTimeout(1600);
  console.log("jump", await p.evaluate(() => [location.hash, window.scrollY]));
  await p.locator(".flatMode").click();
  assert.equal(await p.locator("canvas").count(), 0);
  console.log("skip passed");
} catch (e) {
  console.error((await p.locator("body").innerText()).slice(0, 800));
  throw e;
} finally {
  await b.close();
}
