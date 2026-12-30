import cinema from "./cinema.css?raw";
import { motion, enrich, storyPlayer, handleProduct } from "./motion.js";
import reveal from "./node_modules/reveal.js/dist/reveal.js?raw";
import css from "./node_modules/reveal.js/dist/reveal.css?raw";
import gsap from "./node_modules/gsap/dist/gsap.min.js?raw";
import base from "./viewport.css?raw";
export const themes = [
  ["极光紫", "#100d2b", "#fbfaff", "#a28aff", "#5038ff", "#eea3ff"],
  ["冰川蓝", "#e4f3ff", "#11244b", "#226ceb", "#1361df", "#75ebff"],
  ["日落橙", "#fff2e5", "#421905", "#ed6325", "#f94716", "#ffc771"],
  ["森林绿", "#072c27", "#f0ffef", "#78eab6", "#00ab86", "#e5fda5"],
];
export const demo = {
  name: "未来设计趋势.pptx",
  w: 1280,
  h: 720,
  slides: [
    ["智能时代的\n设计新范式", "从人机协作到体验重塑，探索设计的下一种可能。"],
    ["设计的三个转变", "从工具到伙伴", "从界面到意图", "从交付到迭代"],
    ["人机协作，重塑创意", "让 AI 生成多种方向，让设计师做出关键选择。"],
    ["效率提升，价值回归", "概念探索", "视觉设计", "方案验证", "迭代优化"],
    ["让想法成为体验", "发现问题", "快速原型", "验证反馈"],
    ["一起设计未来", "感谢聆听  /  THANK YOU"],
  ].map(([title, ...lines], i) => ({ title, lines, kind: i })),
};
const esc = (v) =>
  String(v ?? "").replace(
    /[&<>"']/g,
    (x) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        x
      ],
  );
const color = (v, d) => (/^#[a-f0-9]{3,8}$/i.test(v) ? v : d);
const num = (v) => (Number.isFinite(+v) ? +v : 0);
export const pad = (n) => String(n).padStart(2, "0");
export function wave(theme, variant = 0) {
  const [, , ink, a, b, c] = themes[theme];
  let lines = "";
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < 88; i++) {
      const t = i / 87;
      const d =
        j === 0
          ? "M 350 " +
            (845 - 110 * t) +
            " C 740 " +
            (470 + 300 * t) +
            " 775 " +
            (850 - 520 * t) +
            " 935 " +
            (414 - 240 * t) +
            " S 1150 " +
            (80 + 620 * t) +
            " 1390 " +
            (-90 + 185 * t)
          : "M 470 810 C 755 " +
            (780 - 510 * t) +
            " 860 " +
            (96 + 440 * t) +
            " 1050 " +
            (348 + 200 * t) +
            " S 1330 " +
            (560 - 540 * t) +
            " 1470 340";
      lines +=
        '<path d="' +
        d +
        '" opacity="' +
        (0.38 + 0.61 * Math.sin(t * Math.PI)).toFixed(2) +
        '"/>';
    }
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720"><defs><linearGradient id="g" x2="1" y2=".28"><stop stop-color="' +
    b +
    '"/><stop offset=".43" stop-color="' +
    a +
    '"/><stop offset=".68" stop-color="' +
    c +
    '"/><stop offset="1" stop-color="' +
    b +
    '"/></linearGradient><radialGradient id="f"><stop stop-color="' +
    b +
    '" stop-opacity=".55"/><stop offset="1" stop-color="' +
    b +
    '" stop-opacity="0"/></radialGradient></defs><ellipse cx="1000" cy="380" rx="540" ry="490" fill="url(#f)"/><g fill="none" stroke="url(#g)" stroke-width="1.65" transform="' +
    (variant % 2 ? "translate(0 720) scale(1 -1)" : "") +
    '">' +
    lines +
    "</g></svg>";
  return "data:image/svg+xml," + encodeURIComponent(svg);
}
const memo = {};
function element(e) {
  const style =
    "position:absolute;left:" +
    num(e.x) +
    "px;top:" +
    num(e.y) +
    "px;width:" +
    num(e.w) +
    "px;height:" +
    num(e.h) +
    "px;transform:rotate(" +
    num(e.rotate) +
    "deg);font-size:" +
    num(e.font) +
    "px;font-weight:" +
    (e.bold ? 700 : 400) +
    ";color:" +
    color(e.color, "#162031") +
    ";background:" +
    color(e.fill, "transparent") +
    ";border-radius:" +
    (e.shape === "ellipse" ? "50%" : e.shape === "roundRect" ? "14px" : "0") +
    ";border:" +
    num(e.border) +
    "px solid " +
    color(e.stroke, "transparent") +
    ";justify-content:" +
    ({ top: "start", bottom: "end" }[e.vertical] || "center") +
    ";text-align:" +
    (["center", "right", "justify"].includes(e.align) ? e.align : "left");
  return '<div class="obj fx" style="' + style + '">' + content(e) + "</div>";
}
function content(e) {
  if (e.graph)
    return (
      '<img data-graph="' +
      esc(e.graph) +
      '" data-static="' +
      esc(e.img) +
      '" src="' +
      esc(e.img) +
      '" alt="图表">'
    );
  if (e.img) return '<img src="' + esc(e.img) + '" alt="">';
  if (e.rows)
    return (
      "<table>" +
      e.rows
        .map(
          (r) =>
            "<tr>" + r.map((c) => "<td>" + esc(c) + "</td>").join("") + "</tr>",
        )
        .join("") +
      "</table>"
    );
  return "<span>" + esc(e.text) + "</span>";
}
export function markup(s, i, theme, original, spots = []) {
  const html = pageBody(s, i, theme, original);
  return (
    html.slice(0, -6) +
    spots
      .map(
        (pt, j) =>
          '<button type="button" class="hot ' +
          (pt.x > 80 ? "east" : pt.x < 20 ? "west" : "") +
          (pt.y > 78 ? " south" : "") +
          '" data-jump="' +
          num(pt.to) +
          '" style="left:' +
          num(pt.x) +
          "%;top:" +
          num(pt.y) +
          '%">' +
          (j + 1) +
          "<em>" +
          esc(pt.label || "查看详情") +
          "</em></button>",
      )
      .join("") +
    "</div>"
  );
}
function trend(raw) {
  if (!raw?.trim()) return "";
  const values = raw
    .trim()
    .split(/[,，\s]+/)
    .map(Number);
  if (
    values.length < 2 ||
    values.length > 8 ||
    !values.every((x) => Number.isFinite(x) && Math.abs(x) < 1e8)
  )
    return "";
  const lo = Math.min(...values),
    hi = Math.max(...values);
  const pts = values.map((v, j) => [
    30 + (j * 340) / (values.length - 1),
    hi === lo ? 75 : 125 - ((v - lo) / (hi - lo)) * 85,
  ]);
  return (
    '<svg class="spark" viewBox="0 0 400 150" role="img" aria-label="趋势图"><path pathLength="1" fill="none" stroke="var(--a)" stroke-width="4" d="M' +
    pts.map((pt) => pt.join(" ")).join(" L") +
    '"/>' +
    pts
      .map(
        ([x, y], j) =>
          '<circle cx="' +
          x +
          '" cy="' +
          y +
          '" r="5" fill="var(--a)"/><text x="' +
          x +
          '" y="' +
          (y - 15) +
          '" fill="currentColor" text-anchor="middle" font-size="14">' +
          values[j] +
          "</text>",
      )
      .join("") +
    "</svg>"
  );
}
function pageBody(s, i, theme, original) {
  if (original && s.els)
    return (
      '<div class="page" style="background:' +
      color(s.bg, "#fff") +
      '">' +
      s.els.map(element).join("") +
      "</div>"
    );
  const [, bg, ink, a, b] = themes[theme],
    key = theme + "-" + (i % 2);
  const img = (memo[key] ??= wave(theme, i));
  const card = (x, k) =>
    '<div class="tile fx"><small>' +
    pad(k + 1) +
    "</small><b>" +
    esc(x) +
    "</b></div>";
  let body = "";
  if (s.preview || (s.plan?.headline && s.els?.length === 1 && s.els[0].img)) {
    const title = s.plan?.headline ?? s.title;
    const caption = s.plan?.caption ?? (s.lines || []).slice(1, 4).join(" ");
    body =
      '<div class="feature ' +
      (s.plan?.layout === "poster" ? "poster" : "") +
      '"><div><strong class="fx">' +
      esc(title.slice(0, 38)) +
      '</strong><p class="fx caption">' +
      esc(caption.slice(0, 105)) +
      "</p>" +
      trend(s.plan?.trend) +
      '</div><img class="fx" src="' +
      esc(s.els[0].img) +
      '" alt=""></div>';
  } else if (s.els) {
    const media = s.els.filter((x) => x.img || x.rows),
      text = s.els.filter((x) => x.text?.trim());
    const title = text.splice(s.plan?.title || 0, 1)[0]?.text || s.title;
    const layout = s.plan?.layout;
    if (
      !media.length &&
      layout === "cards" &&
      text.length >= 2 &&
      text.length <= 4 &&
      text.every((x) => x.text.length < 55) &&
      title.length < 16
    )
      body =
        '<strong class="fx">' +
        esc(title) +
        '</strong><div class="tiles">' +
        text.map((e, k) => card(e.text, k)).join("") +
        "</div>";
    else if (
      !media.length &&
      layout === "hero" &&
      title.length < 13 &&
      text.map((x) => x.text).join("").length < 60
    )
      body =
        '<div class="hero"><strong class="fx">' +
        esc(title) +
        '</strong><p class="fx">' +
        esc(text.map((x) => x.text).join("\n")) +
        "</p></div>";
    else
      body =
        '<div class="remix"><div><strong class="fx">' +
        esc(title) +
        "</strong>" +
        text
          .map(
            (e, j) =>
              '<p class="fx">' +
              (layout === "list" ? pad(j + 1) + "　" : "") +
              esc(e.text) +
              "</p>",
          )
          .join("") +
        "</div>" +
        (media.length
          ? '<div class="media">' +
            media
              .map((e) => '<div class="fx">' + content(e) + "</div>")
              .join("") +
            "</div>"
          : "") +
        "</div>";
  } else if (i === 2)
    body =
      '<div class="hero"><strong class="fx" style="font-size:68px">让创意更快落地</strong><div class="metric fx">68.5%</div><p class="fx">原型制作时间缩短 · 示例数据</p></div>';
  else if (i === 4)
    body =
      '<div class="hero"><strong class="fx" style="font-size:76px">看见每一种可能</strong><p class="fx">点击右侧色块，体验产品换色。</p></div><div class="product fx">FORM  /  01<div class="orb"></div><output>星云紫</output><div>' +
      ["#5736ff", "#ff6035", "#059b80"]
        .map(
          (c, j) =>
            '<button aria-pressed="' +
            (j === 0) +
            '" style="--tone:' +
            c +
            '" data-tone="' +
            c +
            '" data-angle="' +
            (-12 + j * 35) +
            '" title="' +
            ["星云紫", "熔岩橙", "松石绿"][j] +
            '"></button>',
        )
        .join("") +
      "</div></div>";
  else if (i === 1)
    body =
      '<strong class="fx">' +
      esc(s.title) +
      '</strong><div class="tiles">' +
      s.lines.map(card).join("") +
      "</div>";
  else if (i === 3)
    body =
      '<strong class="fx">' +
      s.title +
      '</strong><div class="bars">' +
      s.lines
        .map(
          (x, k) =>
            '<div class="fx">' +
            x +
            '<span style="width:' +
            (32 + 12 * k) +
            '%"></span></div>',
        )
        .join("") +
      "</div>";
  else
    body =
      '<div class="hero"><strong class="fx">' +
      esc(s.title) +
      '</strong><p class="fx">' +
      esc(s.lines[0]) +
      "</p></div>";
  return (
    '<div class="page art" style="background:' +
    bg +
    ";color:" +
    ink +
    ";--a:" +
    a +
    ";--b:" +
    b +
    '"><img class="ribbon" style="opacity:' +
    (s.els || [1, 3, 4].includes(i) ? 0.24 : 1) +
    '" src="' +
    img +
    '"><div class="kicker fx"><i></i>' +
    (s.els ? "SLIDE  /  " + pad(i + 1) : "DESIGN FUTURES    /    2026") +
    "</div>" +
    body +
    '<div class="folio">' +
    (s.els ? "SLIDEMOTION" : "DESIGN TREND REPORT") +
    "<span>" +
    pad(i + 1) +
    "</span></div></div>"
  );
}
export const styles =
  cinema +
  `
.page,.page *{box-sizing:border-box}.page{width:100%;height:100%;position:relative;overflow:hidden;text-align:left;font:400 26px/1.38 Arial,"PingFang SC","Microsoft Yahei",sans-serif}
.page .obj{display:flex;flex-direction:column;white-space:pre-wrap;overflow:hidden;overflow-wrap:anywhere;line-height:1.2}
.page img{width:100%;height:100%;max-height:none;max-width:none;margin:0;display:block}
.page table{border-collapse:collapse;width:100%;font-size:21px;color:#232439;background:#fff}.page td{border:1px solid #c7cbd5;padding:8px}.page tr:first-child{background:#ebe9ff;font-weight:bold}
.art{padding:70px 86px}.art .ribbon{position:absolute;inset:0;object-fit:cover;pointer-events:none}
.art .kicker,.art .folio{position:relative;display:flex;align-items:center;letter-spacing:3px;font:600 17px Arial;gap:18px;white-space:pre;color:var(--a)}
.art .kicker i{height:3px;width:50px;background:currentColor}.art .folio{position:absolute;bottom:52px;left:86px;right:86px;justify-content:space-between;font-size:15px;color:inherit;opacity:.72}
.art strong{display:block;font-size:62px;line-height:1.2;letter-spacing:-2px;white-space:pre-line;position:relative;margin-top:72px;font-weight:750}
.art .hero strong{font-size:94px;margin-top:106px;letter-spacing:-3px}
.art p{position:relative;margin:32px 0 0;font-size:25px;opacity:.76;white-space:pre-line}
.tiles{display:flex;gap:26px;margin-top:64px}.tile{flex:1;display:flex;flex-direction:column;justify-content:space-between;height:240px;padding:32px;border:1px solid var(--a);background:color-mix(in srgb,var(--a) 12%,transparent);border-radius:22px}.tile small{font:48px Arial;color:var(--a)}.tile b{font-size:32px}
.bars{position:relative;margin-top:42px}.bars div{display:flex;align-items:center;gap:36px;margin:30px 0}.bars span{height:30px;border-radius:6px;background:linear-gradient(90deg,var(--b),var(--a))}
.remix{display:flex;align-items:center;gap:45px;position:relative;height:520px;overflow:hidden;overflow-wrap:anywhere}.remix>div{flex:1;min-width:0}.remix strong{margin:0}.remix .media{display:flex;height:100%;gap:10px;flex-direction:column;justify-content:center}.media>div{min-height:0;overflow:hidden}.media img{object-fit:contain}
`;
export function fit(page) {
  if (!page) return;
  for (const box of page.querySelectorAll(
    ".obj,.remix>div,.tile b,.feature>div",
  )) {
    if (box.querySelector("img") && !box.classList.contains("media")) continue;
    let nodes = [box, ...box.querySelectorAll("p,strong,table")];
    for (
      let i = 0;
      i < 28 &&
      (box.scrollWidth > box.clientWidth + 2 ||
        box.scrollHeight >
          (box.parentElement.classList.contains("remix") ||
          box.parentElement.classList.contains("feature")
            ? 510
            : box.clientHeight) +
            2);
      i++
    ) {
      for (const n of nodes)
        n.style.fontSize =
          Math.max(5, parseFloat(getComputedStyle(n).fontSize) * 0.91) + "px";
    }
  }
}
export function animate(el, effect, speed, engine) {
  if (!el) return;
  const nodes = el.querySelectorAll(".fx");
  engine.killTweensOf(nodes);
  if (
    effect === "none" ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return;
  const motion = {
    fade: {},
    up: { y: 42 },
    zoom: { scale: 0.84 },
    left: { x: 65 },
  }[effect];
  engine.from(nodes, {
    ...motion,
    opacity: 0,
    duration: speed,
    ease: "power3.out",
    stagger: Math.min(0.12, 1.4 / nodes.length),
    clearProps: "opacity,transform",
  });
}
export function output(d, opts, start = 0) {
  const { w, h, theme, original, effect, speed, auto } = opts;
  const slides = d.slides
    .map(
      (s, i) =>
        '<section style="height:100%;padding:0">' +
        markup(s, i, theme, original, opts.spots?.[i]) +
        "</section>",
    )
    .join("");
  const script = (txt) =>
    "<script>" + txt.replace(/<\/script/gi, "<\\/script") + "\n</script>";
  const story = !!opts.story;
  const common = `
 const fitPage=${fit.toString()},play=${animate.toString()},enrich=${enrich.toString()},motion=${motion.toString()},product=${handleProduct.toString()};
 function run(p){fitPage(p);enrich(p);play(p,'${effect}',${speed},window.gsap);motion(p,window.gsap,${speed},${effect !== "none"})}
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&parent!==window)parent.postMessage('close-slide','*')})
 document.addEventListener('click',e=>{if(product(e.target))return;const btn=e.target.closest('[data-jump]');if(btn)jump(+btn.dataset.jump)})
 `;
  return (
    '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data:; style-src \'unsafe-inline\'; script-src \'unsafe-inline\';"><title>' +
    esc(d.name) +
    "</title><style>" +
    base +
    css +
    styles +
    'html,body,.reveal{background:#101019!important}.reveal .controls{color:#9f8bff}.reveal .progress{color:#8263fa}</style><body><div class="' +
    (story ? "story" : "reveal") +
    '"><div class="slides">' +
    slides +
    "</div>" +
    (story
      ? '<div id="line"></div><nav><button id="back" aria-label="上一页">↑</button><span id="pageIndex"></span><button id="forward" aria-label="下一页">↓</button></nav>'
      : "") +
    "</div>" +
    script(gsap) +
    (story
      ? script(
          common +
            `const jump=(${storyPlayer.toString()})(${w},${h},${start},run,${!!auto})`,
        )
      : script(reveal) +
        script(
          common +
            `
 const jump=i=>r.slide(i);
 const r=new Reveal({width:${w},height:${h},margin:0,minScale:.02,maxScale:8,scrollActivationWidth:null,center:false,controls:true,progress:true,transition:'${effect === "none" ? "none" : "fade"}',autoSlide:${auto ? 6000 : 0},loop:${!!auto},disableLayout:false});
 function show(){const p=r.getCurrentSlide();run(p)}
 r.initialize().then(()=>{r.slide(${start});show();r.on('slidechanged',show);document.body.addEventListener('click',e=>{if(!e.target.closest('button,a,.controls,.progress')&&!r.isOverview())r.next()})});
 `,
        )) +
    "</body></html>"
  );
}
