import { PDFDocument, rgb } from "pdf-lib";
import { chromium } from "playwright";
import { preview } from "vite";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
const server = await preview({ preview: { host: "127.0.0.1", port: 4292 } });
const b = await chromium.launch({ channel: "chrome" });
try {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  p.setDefaultTimeout(12000);
  const errors = [];
  p.on("pageerror", (e) => {
    console.error(e.message.slice(0, 230));
    errors.push(e);
  });
  p.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(0, 200));
  });
  const url = server.resolvedUrls.local[0];
  const upload = (paths) => p.locator("input[type=file]").setInputFiles(paths);
  const click = (t) => p.getByText(t, { exact: true }).first().click();
  async function save(file) {
    const result = p.waitForEvent("download");
    await click("导出 HTML");
    await (await result).saveAs(file);
  }
  await p.goto(url);
  await click("滚动叙事");
  await p.waitForTimeout(1500);
  await p.screenshot({ path: "/tmp/work2.png" });
  await save("/tmp/story.html");
  await p.goto("file:///tmp/story.html");
  await p.locator(".story .hold").first().waitFor();
  await p.keyboard.press("ArrowDown");
  await p.waitForTimeout(1100);
  assert.equal(await p.locator("#pageIndex").textContent(), "2 / 6");
  await p.keyboard.press("ArrowDown");
  await p.waitForTimeout(2300);
  assert.equal(await p.locator(".metric .digit").textContent(), "68.5");
  await p.locator('.product [title="熔岩橙"]').click();
  assert.equal(await p.locator(".product output").textContent(), "熔岩橙");
  console.log("story, metric, product OK");
  const pdf = await PDFDocument.create();
  for (let i of [1, 2]) {
    const page = pdf.addPage([700, 400]);
    page.drawRectangle({
      x: 0,
      y: 0,
      width: 700,
      height: 400,
      color: rgb(0.12, 0.06, 0.24),
    });
    page.drawText("New design / " + i, {
      x: 55,
      y: 235,
      size: 48,
      color: rgb(1, 1, 1),
    });
    page.drawText("Revenue +42%", {
      x: 55,
      y: 115,
      size: 32,
      color: rgb(0.6, 0.5, 1),
    });
  }
  await fs.writeFile("/tmp/interactive.pdf", await pdf.save());
  await p.goto(url);
  await upload("/tmp/interactive.pdf");
  await p.waitForSelector(".canvas .obj img");
  assert.equal(await p.locator(".thumb").count(), 2);
  console.log("PDF OK");
  if (process.env.LOCAL_MODEL) {
    await click("AI 重排当前页");
    await p.waitForSelector(".canvas .feature strong", { timeout: 65000 });
    console.log(
      "AI OK",
      await p.locator(".canvas .feature strong").textContent(),
    );
  }
  await upload(["/tmp/work2.png", "/tmp/work2.png"]);
  await p.getByText("图片演示 · 2 张").waitFor();
  await click("创意重排");
  await click("编辑视觉文案与趋势图");
  await p.getByPlaceholder("例如 12, 30, 42").fill("12,30,42");
  await p.waitForSelector(".canvas .spark path");
  await click("滚动叙事");
  await click("添加交互热点");
  await p.locator(".canvas").click();
  await p.getByLabel("热点文字1").fill("下一步");
  await save("/tmp/hot.html");
  await p.context().setOffline(true);
  await p.goto("file:///tmp/hot.html");
  await p.locator(".hot").click();
  await p.waitForTimeout(1100);
  assert.equal(await p.locator("#pageIndex").textContent(), "2 / 2");
  assert.equal(errors.length, 0);
  console.log("images and offline hotspot OK");
} finally {
  await b.close();
  server.httpServer.close();
}
