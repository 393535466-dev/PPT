import "./fixture.mjs";
import { chromium } from "playwright";
import { preview } from "vite";
import assert from "node:assert/strict";
const server = await preview({ preview: { host: "127.0.0.1", port: 4278 } });
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  p.on("pageerror", (e) => {
    console.error(e.message.slice(0, 200));
    errors.push(e);
  });
  p.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(0, 200));
  });
  p.setDefaultTimeout(8000);
  await p.goto(server.resolvedUrls.local[0]);
  await p.waitForTimeout(1400);
  await p.screenshot({ path: "/tmp/sm.png" });
  async function save(path) {
    const dl = p.waitForEvent("download");
    await p.getByText("导出 HTML").click();
    await (await dl).saveAs(path);
  }
  await save("/tmp/SlideMotion.html");
  await p.locator("input[type=file]").setInputFiles("/tmp/sm.pptx");
  await p.waitForSelector(".canvas .obj", { timeout: 30000 });
  await p.waitForSelector(".canvas .obj");
  assert.equal(await p.locator(".thumb").count(), 2);
  await p.getByLabel("下一页").click();
  await p.waitForTimeout(1500);
  await p.screenshot({ path: "/tmp/sm2.png" });
  assert.equal(await p.locator(".canvas td").count(), 4);
  await save("/tmp/sm.html");
  await p.getByText("创意重排").click();
  await p.getByText("森林绿").click();
  await p.locator("select").selectOption("zoom");
  await p.getByRole("switch").click();
  await p.waitForSelector(".canvas .remix");
  await p.getByText("原稿布局").click();
  await p.getByText("放映", { exact: true }).click();
  await p.frameLocator("iframe").locator("section.present").waitFor();
  await p.getByTitle("退出放映").click();
  await p.context().setOffline(true);
  for (const path of ["/tmp/sm.html", "/tmp/SlideMotion.html"]) {
    await p.goto("file://" + path);
    await p.waitForSelector("section.present");
    await p.waitForTimeout(1500);
    await p.screenshot({ path: path + ".png" });
    await p.keyboard.press("ArrowRight");
    await p.waitForSelector("section:nth-child(2).present");
    await p.waitForTimeout(1200);
    assert(
      await p
        .locator("section.present img")
        .evaluateAll((imgs) => imgs.every((img) => img.naturalWidth > 0)),
    );
  }
  assert.equal(errors.length, 0);
  console.log("OK");
} finally {
  await browser.close();
  server.httpServer.close();
}
