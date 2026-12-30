// These functions are also serialized into the offline player. Keep them self-contained.
export function enrich(root) {
  const targets = root.querySelectorAll(
    ".obj,.remix strong,.remix p,.hero strong,.hero p,.tile b,.metric,.art .caption",
  );
  for (const box of targets) {
    if (box.querySelector(".digit")) continue;
    const walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
    const list = [];
    while (walker.nextNode()) list.push(walker.currentNode);
    for (const node of list) {
      const parts = node.data.split(
        /((?<![\w.])-?\d[\d,]*(?:\.\d+)?(?=\s*(?:[%％万亿倍元个家人天项次台件秒名分]|[KkMm]\b|$)))/g,
      );
      if (parts.length === 1) continue;
      node.replaceWith(
        ...parts.map((s, j) => {
          if (j % 2 === 0 || s.length > 14 || /^(19|20)\d{2}$/.test(s))
            return s;
          const span = document.createElement("span");
          span.className = "digit";
          span.dataset.final = s;
          span.textContent = s;
          return span;
        }),
      );
    }
  }
}
export function motion(el, engine, speed, enabled) {
  const live =
    enabled && !matchMedia("(prefers-reduced-motion: reduce)").matches;
  for (const span of el.querySelectorAll(".digit")) {
    const end = span.dataset.final,
      val = Number(end.replaceAll(",", "")),
      dp = end.split(".")[1]?.length || 0;
    span._count?.kill();
    span.textContent = end;
    if (!live || !Number.isFinite(val)) continue;
    const fmt = new Intl.NumberFormat("en-US", {
      minimumFractionDigits: dp,
      maximumFractionDigits: dp,
      useGrouping: end.includes(","),
    });
    const state = { v: 0 };
    span.textContent = fmt.format(0);
    span._count = engine.to(state, {
      v: val,
      duration: speed * 1.7,
      ease: "power2.out",
      onUpdate: () => (span.textContent = fmt.format(state.v)),
      onComplete: () => (span.textContent = end),
    });
  }
  for (const path of el.querySelectorAll(".spark path")) {
    engine.killTweensOf(path);
    path.style.strokeDasharray = "1";
    path.style.strokeDashoffset = "0";
    if (live)
      engine.fromTo(
        path,
        { strokeDashoffset: 1 },
        { strokeDashoffset: 0, duration: speed * 2, ease: "power2.inOut" },
      );
  }
  const bars = el.querySelectorAll(".bars span");
  if (live && bars.length)
    engine.fromTo(
      bars,
      { scaleX: 0, transformOrigin: "left" },
      { scaleX: 1, duration: speed * 1.5, stagger: 0.12 },
    );
  for (const pic of el.querySelectorAll("img[data-graph]")) {
    const raw = pic.dataset.graph;
    pic.src = live
      ? raw.replace(
          "data:image/svg+xml;charset=utf-8,",
          "data:image/svg+xml;charset=utf-8," +
            "%20".repeat((pic._pass = (pic._pass || 0) + 1) % 20),
        )
      : pic.dataset.static;
  }
}
export function storyPlayer(w, h, start, run, auto) {
  const container = document.querySelector(".slides"),
    sections = [...container.children],
    small = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const progress = document.querySelector("#line"),
    label = document.querySelector("#pageIndex");
  let active = -1,
    waiting = false;
  function go(i) {
    sections[Math.min(sections.length - 1, Math.max(0, i))].scrollIntoView({
      behavior: small ? "instant" : "smooth",
    });
  }
  function update() {
    waiting = false;
    let selected = 0;
    sections.forEach((s, i) => {
      const rect = s.getBoundingClientRect(),
        t = rect.top / innerHeight;
      if (t <= 0.45) selected = i;
      if (rect.bottom < 0 || t > 1.1) return;
      const hold = s.firstElementChild,
        stage = hold.firstElementChild;
      const amount = Math.max(0, Math.min(1, -t / 0.65));
      stage.style.transform =
        "scale(" + Math.min(innerWidth / w, innerHeight / h) + ")";
      if (!small) {
        const art = stage.querySelector(
          ".ribbon,.obj img:not([data-graph]),.product",
        );
        if (art) art.style.scale = String(1 + 0.1 * amount);
        const title = stage.querySelector(".hero strong,.feature strong");
        if (title) title.style.translate = "0 " + -28 * amount + "px";
        const line = stage.querySelector(".hero p,.feature p");
        if (line) line.style.translate = "0 " + -12 * amount + "px";
        stage.style.opacity = String(Math.max(0.1, 1 - Math.max(0, t) * 0.95));
        stage.style.translate = "0 " + Math.max(0, t) * 8 + "vh";
      }
    });
    if (active !== selected) {
      active = selected;
      run(sections[active]);
      label.textContent = active + 1 + " / " + sections.length;
    }
    progress.style.width =
      (100 * scrollY) /
        Math.max(1, document.documentElement.scrollHeight - innerHeight) +
      "%";
  }
  for (const s of sections) {
    const hold = document.createElement("div"),
      stage = document.createElement("div");
    hold.className = "hold";
    stage.className = "storyStage";
    stage.style.cssText = "width:" + w + "px;height:" + h + "px";
    stage.append(s.firstElementChild);
    hold.append(stage);
    s.append(hold);
  }
  addEventListener(
    "scroll",
    () => {
      if (!waiting) {
        waiting = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true },
  );
  addEventListener("resize", update);
  document.querySelector("#forward").onclick = () => go(active + 1);
  document.querySelector("#back").onclick = () => go(active - 1);
  addEventListener("keydown", (e) => {
    if (e.target.closest("button") && [" ", "Enter"].includes(e.key)) return;
    if (
      [
        "ArrowDown",
        "ArrowRight",
        "PageDown",
        " ",
        "ArrowLeft",
        "ArrowUp",
        "PageUp",
      ].includes(e.key)
    ) {
      e.preventDefault();
      go(
        active + (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key) ? -1 : 1),
      );
    }
  });
  sections[start].scrollIntoView();
  update();
  if (auto) setInterval(() => go((active + 1) % sections.length), 6000);
  return go;
}
export function handleProduct(target) {
  const button = target.closest("[data-tone]");
  if (!button) return false;
  const parent = button.closest(".product");
  parent.style.setProperty("--tone", button.dataset.tone);
  parent.querySelector(".orb").style.transform =
    "rotate(" + button.dataset.angle + "deg)";
  parent.querySelector("output").textContent = button.title;
  for (const item of parent.querySelectorAll("button"))
    item.setAttribute("aria-pressed", String(item === button));
  return true;
}
