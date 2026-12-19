import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const cases = JSON.parse(fs.readFileSync("src/lib/briefs.json", "utf8"));
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const url = process.env.URL || "http://localhost:3017";
try {
  const page = await b.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(url + "/problems?case=R1");
  await page.getByText("Play story").tap();
  await page.waitForFunction(
    () => document.querySelector("audio")?.currentTime > 0.3,
  );
  const a = page.locator("audio");
  await page.getByLabel("Mute narration", { exact: true }).tap();
  assert.equal(await a.evaluate((el) => el.muted), true);
  await page.getByLabel("Unmute narration", { exact: true }).tap();
  await page.getByText("Pause", { exact: true }).tap();
  const time = await a.evaluate((el) => el.currentTime);
  await page.waitForTimeout(300);
  assert.equal(time, await a.evaluate((el) => el.currentTime));
  await page.getByText("Play story").tap();
  await page.waitForFunction(
    (t) => document.querySelector("audio").currentTime > t,
    time,
  );
  await page.getByText("The twist", { exact: true }).waitFor();
  assert.ok((await a.evaluate((el) => el.src)).endsWith("R1-1.mp3"));
  await page.getByLabel("Next problem").tap();
  await page.getByRole("heading", { name: "The blocked toilet" }).waitFor();
  assert.equal(await a.evaluate((el) => el.paused), true);
  for (const { id } of cases) {
    const result = await page.evaluate(async (id) => {
      const ctx = new OfflineAudioContext(1, 1, 24000);
      const durations = [];
      for (let i = 0; i < 3; i++) {
        const res = await fetch("/narration/" + id + "-" + i + ".mp3");
        if (!res.ok) throw Error("Missing audio " + id + "-" + i);
        const audio = await ctx.decodeAudioData(await res.arrayBuffer());
        const buf = audio.getChannelData(0);
        if (!buf.some((x) => Math.abs(x) > 0.12)) throw Error("Silent " + id);
        durations.push(audio.duration);
      }
      return durations;
    }, id);
    assert.ok(result.every((d) => d > 1 && d < 18));
    console.log(id, result.map((d) => d.toFixed(1)).join(" "));
  }
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
