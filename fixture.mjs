import PPTX from "pptxgenjs";
const p = new PPTX();
p.layout = "LAYOUT_WIDE";
const a = p.addSlide();
a.background = { color: "EEF1FA" };
a.addText("年度计划", {
  x: 1,
  y: 1,
  w: 6,
  h: 1,
  fontSize: 38,
  color: "123456",
  bold: true,
});
a.addText("增长策略", { x: 1, y: 3, w: 5, h: 1, fontSize: 22 });
a.addShape("ellipse", { x: 8, y: 1, w: 3, h: 3, fill: { color: "FF7100" } });
a.addImage({
  data: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=",
  x: 1,
  y: 5,
  w: 1,
  h: 1,
});
const b = p.addSlide();
b.addChart(
  p.ChartType.bar,
  [{ name: "收入", labels: ["Q1", "Q2"], values: [2, 7] }],
  { x: 1, y: 1, w: 5, h: 4 },
);
b.addTable(
  [
    ["产品", "销量"],
    ["A", "10"],
  ],
  { x: 7, y: 1, w: 4, h: 2 },
);
await p.writeFile({ fileName: "/tmp/sm.pptx" });
