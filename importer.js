function snapshot(canvas, title, lines = []) {
  const scale = Math.min(1280 / canvas.width, 720 / canvas.height);
  const w = canvas.width * scale,
    h = canvas.height * scale;
  const img = canvas.toDataURL("image/jpeg", 0.91);
  const mini = document.createElement("canvas");
  mini.width = Math.round(w * 0.6) || 1;
  mini.height = Math.round(h * 0.6) || 1;
  mini.getContext("2d").drawImage(canvas, 0, 0, mini.width, mini.height);
  return {
    title,
    lines,
    preview: mini.toDataURL("image/jpeg", 0.8),
    bg: "#101019",
    els: [{ img, w, h, x: (1280 - w) / 2, y: (720 - h) / 2 }],
  };
}
async function pdf(file, progress) {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = (
    await import("pdfjs-dist/build/pdf.worker.min.mjs?url")
  ).default;
  const base = new URL("pdfjs/", document.baseURI).href;
  const task = pdfjs.getDocument({
    cMapUrl: base + "cmaps/",
    cMapPacked: true,
    standardFontDataUrl: base + "standard_fonts/",
    wasmUrl: base + "wasm/",
    iccUrl: base + "iccs/",
    data: new Uint8Array(await file.arrayBuffer()),
    isEvalSupported: false,
  });
  try {
    const doc = await task.promise;
    if (doc.numPages > 60) throw Error("请拆分为每份不超过 60 页的 PDF");
    const slides = [];
    for (let n = 1; n <= doc.numPages; n++) {
      progress(n + " / " + doc.numPages);
      const page = await doc.getPage(n),
        raw = page.getViewport({ scale: 1 });
      const viewport = page.getViewport({
        scale: 1920 / Math.max(raw.width, raw.height),
      });
      const canvas = document.createElement("canvas");
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      await page.render({ canvas, viewport }).promise;
      const lines = (await page.getTextContent()).items
        .map((it) => it.str?.trim())
        .filter(Boolean);
      slides.push(snapshot(canvas, lines[0] || "第 " + n + " 页", lines));
      canvas.width = 0;
      page.cleanup();
    }
    return slides;
  } finally {
    await task.destroy();
  }
}
export async function readFiles(files, progress) {
  const file = files[0];
  if (
    files.length > 60 ||
    files.reduce((t, f) => t + f.size, 0) > 80 * 1024 ** 2
  )
    throw Error("请选择 80 MB 以内的文稿或最多 60 张图片");
  if (files.length === 1 && /\.pptx?$/i.test(file.name))
    return (await import("./parse")).parse(file);
  let slides = [];
  if (files.length === 1 && /\.pdf$/i.test(file.name))
    slides = await pdf(file, progress);
  else {
    if (!files.every((f) => /\.(png|jpe?g|webp|avif|gif|bmp)$/i.test(f.name)))
      throw Error("请选择一份 PPT、PDF 或一组图片");
    for (const f of files) {
      progress(slides.length + 1 + " / " + files.length);
      const im = await createImageBitmap(f);
      const c = document.createElement("canvas"),
        k = Math.min(1, 1920 / Math.max(im.width, im.height));
      c.width = Math.max(1, Math.round(k * im.width));
      c.height = Math.max(1, Math.round(k * im.height));
      const ctx = c.getContext("2d");
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(im, 0, 0, c.width, c.height);
      im.close();
      slides.push(snapshot(c, f.name.replace(/\.[^.]+$/, "")));
      c.width = 0;
    }
  }
  return {
    name: files.length > 1 ? "图片演示 · " + files.length + " 张" : file.name,
    slides,
    w: 1280,
    h: 720,
  };
}
