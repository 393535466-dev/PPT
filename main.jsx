import React, {
  useState,
  useRef,
  useEffect,
  useLayoutEffect,
  useMemo,
} from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowUpFromLine,
  Download,
  Play,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Layers,
  PanelsTopLeft,
  Check,
  Clock3,
  Settings2,
  Sparkles,
  X,
  MonitorPlay,
  FileSliders,
  LoaderCircle,
  Maximize,
  MousePointer2,
  ShieldCheck,
  ChevronDown,
} from "lucide-react";
import { gsap } from "gsap";
import {
  demo,
  themes,
  markup,
  output,
  fit,
  animate,
  styles,
  pad,
  wave,
} from "./deck";
import "./style.css";
const effects = [
  ["up", "上浮渐入"],
  ["fade", "淡入淡出"],
  ["zoom", "缩放进入"],
  ["left", "从右滑入"],
  ["none", "无动效"],
];
function Frame({ html, w, h, run, effect, speed }) {
  const node = useRef();
  useLayoutEffect(() => {
    const wrap = node.current,
      inner = wrap.firstChild;
    const resize = () =>
      (inner.style.transform = "scale(" + wrap.clientWidth / w + ")");
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    resize();
    fit(inner);
    const ctx = gsap.context(() => {
      if (run) animate(inner, effect, speed, gsap);
    }, wrap);
    return () => {
      ro.disconnect();
      ctx.revert();
    };
  }, [html, w, h, run, effect, speed]);
  return (
    <div className="frame" ref={node} style={{ aspectRatio: w + "/" + h }}>
      <div
        style={{ width: w, height: h }}
        dangerouslySetInnerHTML={useMemo(() => ({ __html: html }), [html])}
      />
    </div>
  );
}
const presets = themes.map((t, i) => wave(i));
function App() {
  const [d, setD] = useState(demo),
    [i, index] = useState(0),
    [theme, setTheme] = useState(0),
    [original, setOriginal] = useState(false),
    [effect, setEffect] = useState("up"),
    [speed, setSpeed] = useState(0.8),
    [auto, setAuto] = useState(false),
    [count, replay] = useState(1),
    [notice, message] = useState(""),
    [loading, busy] = useState(false),
    [drag, hover] = useState(false),
    [play, present] = useState(""),
    [side, setSide] = useState("");
  const [thinking, think] = useState(false);
  async function design() {
    const lines = d.slides[i].els
      .filter((e) => e.text?.trim())
      .map((e) => e.text.slice(0, 350))
      .slice(0, 55);
    if (!lines.length) return notify("此页没有可分析的文字，请使用原稿布局");
    think(true);
    try {
      const response = await fetch("/api/layout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lines }),
      });
      if (!response.ok) throw Error();
      const plan = await response.json();
      setD((prev) =>
        prev !== d
          ? prev
          : {
              ...prev,
              slides: prev.slides.map((s, j) => (j === i ? { ...s, plan } : s)),
            },
      );
      setOriginal(false);
      notify("已完成第 " + (i + 1) + " 页的本地 AI 排版");
    } catch {
      notify("本地 AI 未就绪，请运行 vision.command 后重试");
    } finally {
      think(false);
    }
  }
  const input = useRef(),
    toast = useRef(),
    frame = useRef();
  const w = original ? d.w : 1280,
    h = original ? d.h : 720,
    opts = { theme, original, w, h, effect, speed, auto },
    n = d.slides.length;
  const pages = useMemo(
    () => d.slides.map((s, j) => markup(s, j, theme, original)),
    [d, theme, original],
  );
  const go = (j) => index(Math.min(n - 1, Math.max(0, j)));
  const notify = (t) => {
    message(t);
    clearTimeout(toast.current);
    toast.current = setTimeout(() => message(""), 4800);
  };
  async function load(file) {
    if (!file || loading || thinking) return;
    busy(true);
    hover(false);
    try {
      const { parse } = await import("./parse");
      const next = await parse(file);
      setD(next);
      index(0);
      setOriginal(true);
      setSide("");
      notify(
        "已导入 " +
          next.slides.length +
          " 页" +
          (next.missing
            ? " · " + next.missing + " 个元素暂不支持，请核对预览"
            : ""),
      );
    } catch (e) {
      console.error(e);
      notify(
        /^请|^没有|^文档/.test(e.message)
          ? e.message
          : "无法读取文稿，请另存为未加密的 PPTX 再试",
      );
    } finally {
      busy(false);
    }
  }
  function exportFile() {
    const url = URL.createObjectURL(
      new Blob([output(d, opts)], { type: "text/html;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = d.name.replace(/\.pptx?$/i, "") + ".html";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    notify("已生成独立 HTML，可离线演示");
  }
  useEffect(() => {
    document
      .querySelector(".thumb.active")
      ?.scrollIntoView({ block: "nearest" });
  }, [i, d]);
  useEffect(() => {
    const key = (e) => {
      if (play) {
        if (e.key === "Escape") present("");
        return;
      }
      if (
        ["INPUT", "SELECT", "BUTTON"].includes(e.target.tagName) &&
        !e.key.startsWith("Arrow")
      )
        return;
      if (["INPUT", "SELECT"].includes(e.target.tagName)) return;
      if (["ArrowLeft", "ArrowUp", "ArrowRight", "ArrowDown"].includes(e.key)) {
        e.preventDefault();
        go(i + (["ArrowLeft", "ArrowUp"].includes(e.key) ? -1 : 1));
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  useEffect(() => {
    const close = (e) => {
      if (e.source === frame.current?.contentWindow && e.data === "close-slide")
        present("");
    };
    window.addEventListener("message", close);
    return () => window.removeEventListener("message", close);
  }, []);
  function show() {
    present(output(d, opts, i));
  }
  return (
    <div
      className="shell"
      onDragOver={(e) => {
        e.preventDefault();
        hover(true);
      }}
      onDrop={(e) => {
        e.preventDefault();
        hover(false);
        load(e.dataTransfer.files[0]);
      }}
    >
      <style>{styles}</style>
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="logo">
            <span />
            <span />
            <span />
          </div>
          <b className="brand">SlideMotion</b>
          <i className="divider" />
          <div className="filename flex items-center gap-2">
            <FileSliders size={17} />
            <span className="truncate">{d.name}</span>
            {d === demo && <em>示例</em>}
          </div>
        </div>
        <div className="flex gap-2.5">
          <input
            hidden
            type="file"
            accept=".pptx,.ppt"
            ref={input}
            onChange={(e) => {
              load(e.target.files[0]);
              e.target.value = "";
            }}
          />
          <button className="btn" onClick={() => input.current.click()}>
            <ArrowUpFromLine />
            导入 PPT
          </button>
          <button className="btn primary" onClick={exportFile}>
            <Download />
            导出 HTML
          </button>
        </div>
      </header>
      <div className="workspace">
        <aside className={"rail " + (side === "slides" ? "open" : "")}>
          <div className="railhead flex items-center justify-between">
            <b>幻灯片</b>
            <span>{n} 页</span>
          </div>
          <div className="list">
            {pages.map((p, j) => (
              <button
                key={j}
                className={"thumb " + (i === j ? "active" : "")}
                aria-label={"第 " + (j + 1) + " 页"}
                onClick={() => {
                  index(j);
                  setSide("");
                }}
              >
                <span>{j + 1}</span>
                <Frame html={p} w={w} h={h} />
              </button>
            ))}
          </div>
        </aside>
        <main>
          <div className="toolbar flex items-center justify-between">
            <div className="flex gap-2 items-center">
              <button
                className="mobile"
                aria-label="幻灯片"
                onClick={() => setSide("slides")}
              >
                <Layers />
              </button>
              <MonitorPlay size={18} />
              <b>演示预览</b>
              <span className="ratio">
                {Math.abs(w / h - 16 / 9) < 0.02
                  ? "16 : 9"
                  : Math.abs(w / h - 4 / 3) < 0.02
                    ? "4 : 3"
                    : "原始比例"}
              </span>
            </div>
            <div className="flex items-center gap-4">
              <button onClick={() => replay(count + 1)} className="replay">
                <RotateCcw size={15} />
                重播动效
              </button>
              <button className="btn dark" onClick={show}>
                <Play fill="currentColor" />
                放映
              </button>
              <button
                aria-label="演示设置"
                className="mobile"
                onClick={() => setSide("style")}
              >
                <Settings2 />
              </button>
            </div>
          </div>
          <div className="stage">
            <div
              className="canvas"
              style={{ width: "min(100%, " + (100 * w) / h + "cqh)" }}
            >
              <Frame
                key={i}
                html={pages[i]}
                w={w}
                h={h}
                run={count}
                effect={effect}
                speed={speed}
              />
            </div>
          </div>
          <div className="bottom flex items-center justify-center gap-5">
            <button aria-label="上一页" disabled={!i} onClick={() => go(i - 1)}>
              <ChevronLeft />
            </button>
            <div>
              <b>{pad(i + 1)}</b> <span>/</span> {pad(n)}
            </div>
            <button
              aria-label="下一页"
              disabled={i === n - 1}
              onClick={() => go(i + 1)}
            >
              <ChevronRight />
            </button>
          </div>
        </main>
        <aside className={"panel " + (side === "style" ? "open" : "")}>
          <div className="heading">
            <Settings2 size={18} />
            演示设置
          </div>
          <section>
            <h3>
              <PanelsTopLeft />
              页面布局
            </h3>
            <div className="switcher">
              <button
                className={original ? "sel" : ""}
                onClick={() =>
                  d === demo
                    ? notify("示例使用动态主题，导入 PPT 后可保留原稿布局")
                    : setOriginal(true)
                }
              >
                原稿布局
              </button>
              <button
                className={!original ? "sel" : ""}
                onClick={() => setOriginal(false)}
              >
                创意重排
              </button>
            </div>
            {d !== demo && (
              <button disabled={thinking} onClick={design} className="ai">
                <Sparkles size={15} />
                {thinking ? "本地模型分析中…" : "AI 重排当前页"}
              </button>
            )}
            <h4>视觉主题</h4>
            <div className="themes">
              {themes.map(([name, bg, fg], j) => (
                <button
                  className={!original && theme === j ? "chosen" : ""}
                  key={name}
                  onClick={() => {
                    setOriginal(false);
                    setTheme(j);
                  }}
                >
                  <div
                    style={{
                      backgroundColor: bg,
                      color: fg,
                      backgroundImage: 'url("' + presets[j] + '")',
                    }}
                  >
                    Aa
                    {!original && theme === j && (
                      <i>
                        <Check size={12} strokeWidth={3} />
                      </i>
                    )}
                  </div>
                  {name}
                </button>
              ))}
            </div>
          </section>
          <section>
            <h3>
              <Sparkles />
              入场动效
            </h3>
            <div className="select">
              <select
                aria-label="动效"
                value={effect}
                onChange={(e) => setEffect(e.target.value)}
              >
                {effects.map(([v, k]) => (
                  <option key={v} value={v}>
                    {k}
                  </option>
                ))}
              </select>
              <ChevronDown size={16} />
            </div>
            <h4>
              动效时长 <span>{speed.toFixed(1)} s</span>
            </h4>
            <input
              aria-label="动效时长"
              type="range"
              min=".2"
              max="2"
              step=".1"
              value={speed}
              disabled={effect === "none"}
              onChange={(e) => setSpeed(+e.target.value)}
              style={{ "--pct": ((speed - 0.2) / 1.8) * 100 + "%" }}
            />
          </section>
          <section className="flex justify-between items-center">
            <b>自动播放</b>
            <button
              role="switch"
              aria-label="自动播放"
              aria-checked={auto}
              className={"toggle " + (auto ? "on" : "")}
              onClick={() => setAuto(!auto)}
            >
              <i />
            </button>
          </section>
          {auto && <p className="hint">放映时每 6 秒自动翻页，循环播放</p>}
          <footer>
            <ShieldCheck size={15} /> 文件仅在本地处理
          </footer>
        </aside>
        {side && (
          <button
            className="shade"
            aria-label="关闭面板"
            onClick={() => setSide("")}
          />
        )}
      </div>
      {notice && (
        <div role="status" className="toast">
          {notice}
        </div>
      )}
      {(drag || loading) && (
        <div className="drop" onDragLeave={() => hover(false)}>
          {loading ? (
            <LoaderCircle className="animate-spin" />
          ) : (
            <ArrowUpFromLine />
          )}
          {loading ? "正在解析幻灯片…" : "松开鼠标导入 PPT"}
        </div>
      )}
      {play && (
        <div className="player">
          <iframe
            title="放映"
            ref={frame}
            sandbox="allow-scripts"
            srcDoc={play}
            onLoad={() => frame.current.focus()}
          />
          <div>
            <button
              title="全屏"
              onClick={(e) =>
                e.currentTarget.parentNode.parentNode.requestFullscreen?.()
              }
            >
              <Maximize />
            </button>
            <button title="退出放映" onClick={() => present("")}>
              <X />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")).render(<App />);
