import { chromium } from "playwright";
import { zipSync, strToU8 } from "fflate";
import assert from "node:assert/strict";
import fs from "node:fs";
import sharp from "sharp";
import { jsPDF } from "jspdf";
const b = await chromium.launch({ channel: "chrome" });
const url = process.env.URL || "http://localhost:3017";
const pptx = Buffer.from(
  zipSync({
    "[Content_Types].xml": strToU8(
      '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/></Types>',
    ),
    "_rels/.rels": strToU8(
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/></Relationships>',
    ),
    "ppt/presentation.xml": strToU8(
      '<p:presentation xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:sldIdLst/></p:presentation>',
    ),
  }),
);
try {
  for (const width of [1440, 390]) {
    const own = width === 390;
    const context = await b.newContext({
      viewport: { width, height: own ? 844 : 900 },
      isMobile: own,
      hasTouch: own,
    });
    const p = await context.newPage();
    p.setDefaultTimeout(25000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    const button = (name) =>
      p.getByRole("button", { name, exact: true }).click();
    const fill = async (values) => {
      for (const [key, value] of Object.entries(values))
        await p.locator('[name="' + key + '"]').fill(value);
    };
    async function capture(name) {
      const path = "screenshots/" + width + name;
      await p.screenshot({ path: path + ".png", fullPage: true });
      await sharp(path + ".png")
        .resize(own ? 300 : 850)
        .toFile(path + ".jpg");
      assert.equal(await p.evaluate(() => document.body.scrollWidth), width);
    }
    try {
      await p.goto(url + (own ? "/register" : "/register?case=S2"));
      await p.getByText("Team name", { exact: true }).waitFor();
      await p.evaluate(() => document.fonts.ready);
      await capture("reservation");
      await button("Continue");
      await p.getByText("Required", { exact: true }).first().waitFor();
      await fill({
        team: "Cedar",
        name: "Arun Rao",
        email: "arun@example.org",
        "members.0.name": "Isha Sen",
        "members.0.email": "ARUN@example.org",
        "members.1.name": "Varun K",
        "members.1.email": "varun@example.org",
      });
      await button("Continue");
      await p.getByText(/different email/).waitFor();
      await fill({ "members.0.email": "isha@example.org" });
      await button("Add fourth member");
      if (own)
        await fill({
          "members.2.name": "Priya R",
          "members.2.email": "priya@example.org",
        });
      else await button("Remove fourth member");
      await button("Continue");
      if (!own)
        assert.equal(await p.locator("[name=problem]").inputValue(), "S2");
      await button("Write your own");
      if (own)
        await fill({
          definition0: "students",
          definition1: "find drinking water",
          definition2: "ten minutes",
          definition3: "two minutes",
          definition4: "stay hydrated",
          definition5: "unfamiliar stations",
        });
      else {
        await button("Choose a listed problem");
        assert.equal(await p.locator("[name=track]").count(), 0);
        await p.locator("[name=problem]").selectOption("S2");
      }
      await button("Continue");
      await p.getByText(/Attach your presentation/).waitFor();
      const upload = p.locator("input[type=file]");
      await upload.setInputFiles({
        name: "bad.pptx",
        mimeType: "application/octet-stream",
        buffer: Buffer.from("wrong format"),
      });
      await button("Continue");
      await p.getByText(/doesn't match/).waitFor();
      const pdf = new jsPDF();
      pdf.text("Test deck", 20, 30);
      const deck = own
        ? {
            name: "Cedar.pptx",
            mimeType:
              "application/vnd.openxmlformats-officedocument.presentationml.presentation",
            buffer: pptx,
          }
        : {
            name: "Plastic.pdf",
            mimeType: "application/pdf",
            buffer: Buffer.from(pdf.output("arraybuffer")),
          };
      await upload.setInputFiles(deck);
      if (own) await fill({ demo: "https://example.org/demo" });
      await capture("project");
      await button("Continue");
      await button("Save demo");
      await p.getByText("Consent required").waitFor();
      await p.locator("[name=consent]").check();
      await p.locator("[name=declaration]").check();
      await capture("review");
      await button("Save demo");
      await p.getByText("Demo saved locally").waitFor();
      await p.goto(url + "/dashboard");
      await p.getByText(/Cedar · Waiting list/).waitFor();
      assert.equal(await p.getByText("Download event pass PDF").count(), 0);
      await p.getByText("Edit submission").click();
      await p.locator("[name=team]").waitFor();
      assert.equal(await p.locator("[name=team]").inputValue(), "Cedar");
      await button("Continue");
      await p.getByText(deck.name).waitFor();
      await button("Continue");
      await p.getByText(own ? /drinking water/ : /tea-cup/).waitFor();
      await p.goto(url + "/admin");
      await p
        .getByText(/Cedar · Waiting list/)
        .first()
        .click();
      await p.getByText("Idea and materials").last().click();
      if (own)
        assert.equal(
          await p.getByText(/Open prototype/).getAttribute("href"),
          "https://example.org/demo",
        );
      const download = p.waitForEvent("download");
      await button("Download presentation");
      const file = await download;
      assert.deepEqual(fs.readFileSync(await file.path()), deck.buffer);
      const dash = await p.context().newPage();
      await dash.goto(url + "/dashboard");
      await dash.getByText(/Cedar · Waiting list/).waitFor();
      await button("Confirm team seats");
      await dash
        .getByText(/Cedar · Seats confirmed/)
        .waitFor({ timeout: 5000 });
      await dash.close();
      await p.goto(url + "/dashboard");
      await p.getByText(/Cedar · Seats confirmed/).waitFor();
      assert.equal(await p.getByText("Edit submission").count(), 0);
      const pass = p.waitForEvent("download");
      await button("Download event pass PDF");
      await (await pass).saveAs("screenshots/demo.pdf");
      assert.deepEqual(errors, []);
      console.log(width, deck.name, "passed");
    } catch (e) {
      console.error(errors, (await p.locator("body").innerText()).slice(-950));
      throw e;
    }
    await context.close();
  }
} finally {
  await b.close();
}
