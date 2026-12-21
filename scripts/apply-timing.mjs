import { chromium, webkit, devices } from "playwright";
import assert from "node:assert/strict";
for (const ios of [true, false]) {
  const b = ios
    ? await webkit.launch()
    : await chromium.launch({
        channel: "chrome",
        args: ["--enable-unsafe-swiftshader"],
      });
  try {
    const p = await b.newPage(
      ios ? devices["iPhone 13"] : { viewport: { width: 1360, height: 860 } },
    );
    p.on("pageerror", (e) => console.log(e.message));
    await p.goto(process.env.URL || "http://localhost:3017");
    await p.locator(".intro.done").waitFor({ state: "attached" });
    await p.locator("canvas").waitFor();
    await p.waitForTimeout(1400);
    await p.evaluate(() => {
      window.same = true;
      document.addEventListener(
        "click",
        () => (window.start = performance.now()),
        true,
      );
      new MutationObserver((_, observer) => {
        if (document.querySelector("input[name=team]")) {
          window.elapsed = performance.now() - window.start;
          observer.disconnect();
        }
      }).observe(document.body, { childList: true, subtree: true });
    });
    await p.locator("header a[href='/register']").click();
    await p.locator("[name=team]").waitFor();
    assert.ok(await p.evaluate(() => window.same));
    console.log(
      ios ? "iOS" : "Desktop",
      await p.evaluate(() => window.elapsed),
      "ms to form",
    );
    await p.locator("[name=team]").fill("Example team");
  } finally {
    await b.close();
  }
}
