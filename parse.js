import { PptxHandler } from "pptx-viewer-core";
import JSZip from "jszip";
import * as ec from "echarts/core";
import { BarChart, LineChart, PieChart } from "echarts/charts";
import { GridComponent, LegendComponent } from "echarts/components";
import { SVGRenderer } from "echarts/renderers";
ec.use([
  BarChart,
  LineChart,
  PieChart,
  GridComponent,
  LegendComponent,
  SVGRenderer,
]);
function graph(e, animation = false) {
  const c = e.chartData,
    pie = /pie|doughnut/i.test(c.chartType);
  const type = pie ? "pie" : /line|area/i.test(c.chartType) ? "line" : "bar";
  const chart = ec.init(null, null, {
    renderer: "svg",
    ssr: true,
    width: Math.max(100, e.width),
    height: Math.max(80, e.height),
  });
  try {
    chart.setOption({
      animation,
      animationDuration: 1400,
      animationEasing: "cubicOut",
      color: ["#8063ff", "#54c4b6", "#ff9062"],
      legend: { show: c.series.length > 1 },
      ...(pie
        ? {}
        : {
            grid: { left: 50, bottom: 35, right: 15, top: 38 },
            xAxis: { type: "category", data: c.categories },
            yAxis: { type: "value" },
          }),
      series: c.series.map((s) => ({
        type,
        name: s.name,
        data: pie
          ? s.values.map((value, i) => ({ value, name: c.categories[i] }))
          : s.values,
      })),
    });
    return (
      "data:image/svg+xml;charset=utf-8," +
      encodeURIComponent(chart.renderToSVGString())
    );
  } finally {
    chart.dispose();
  }
}
export async function parse(file) {
  if (!/\.pptx?$/i.test(file.name)) throw Error("请选择 .pptx 或 .ppt 文件");
  if (file.size > 80 * 1024 ** 2) throw Error("请选择 80 MB 以内的演示文稿");
  const buf = await file.arrayBuffer(),
    zip = new Uint8Array(buf)[0] === 80 ? await JSZip.loadAsync(buf) : null;
  if (
    zip &&
    Object.values(zip.files).reduce(
      (s, f) => s + (f._data?.uncompressedSize || 0),
      0,
    ) >
      350 * 1024 ** 2
  )
    throw Error("文档解压后过大，请拆分后导入");
  const d = await new PptxHandler().load(buf);
  if (!d.slides.length) throw Error("没有可展示的页面");
  const slides = [];
  let missing = 0;
  for (const s of d.slides) {
    const els = [];
    for (const e of s.elements) {
      const t = e.textStyle || {},
        sh = e.shapeStyle || {};
      const a = {
        x: e.x,
        y: e.y,
        w: e.width,
        h: e.height,
        rotate: e.rotation,
        font: t.fontSize || 20,
        color: t.color,
        bold: t.bold,
        align: t.align,
        vertical: t.vAlign,
        text: e.text,
        fill: sh.fillColor,
        shape: e.shapeType,
        stroke: sh.strokeColor,
        border: sh.strokeWidth,
      };
      if (e.imagePath || e.type === "picture" || e.type === "image") {
        const f = zip?.file(e.imagePath?.replace(/^\//, "") || "missing");
        const ext = e.imagePath?.split(".").pop().toLowerCase();
        if (f && /^(png|jpeg|jpg|webp|gif|svg|bmp)$/.test(ext))
          a.img =
            "data:image/" +
            (ext === "svg" ? "svg+xml" : ext === "jpg" ? "jpeg" : ext) +
            ";base64," +
            (await f.async("base64"));
        else if (/^data:image\//.test(e.imageData)) a.img = e.imageData;
      }
      if (e.tableData)
        a.rows = e.tableData.rows.map((r) => r.cells.map((c) => c.text));
      if (e.chartData)
        try {
          a.img = graph(e);
          a.graph = graph(e, true);
        } catch {}
      if (a.img || a.rows || a.text || a.fill || a.stroke) els.push(a);
      else missing++;
    }
    slides.push({
      els,
      bg: s.backgroundColor,
      title:
        els.find((x) => x.text?.trim())?.text ||
        "第 " + (slides.length + 1) + " 页",
    });
  }
  return {
    name: file.name,
    slides,
    w: d.width || 1280,
    h: d.height || 720,
    missing,
  };
}
