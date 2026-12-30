# SlideMotion

把 PowerPoint、PDF 或一组图片转成可离线播放的 HTML。拖入文件 → 核对原稿布局或选用创意重排 → 设置主题和动效 → 放映或导出单文件。

![SlideMotion 工作台](docs/workspace.png)

## 运行

使用 Node.js 22.12+ 和 npm。在仓库目录运行以下命令。macOS 也可双击 `start.command`。

```sh
npm ci
npm run dev -- --open
```

建议先用示例的 6 页演示熟悉操作。导入后点击左侧缩略图，或用方向键翻页。放映时点击翻页、用方向键前后切换，Esc 退出嵌入放映。开启自动播放后，每 6 秒一页并循环。导出后可直接将 HTML 文件拷贝到其他电脑用现代浏览器打开，播放器、脚本及已提取的图片均内嵌。编辑状态只保留在当前标签页，刷新或重新导入前请导出。

## 发布会式滚动与产品演示

下载 [六页离线示例](docs/SlideMotion-Story.html) 后用浏览器打开。第 3 页展示数字增长，第 4 页是动态条形图，第 5 页可以点击产品色块切换颜色。

1. 导入一份 PPTX、PDF 或一组 PNG、JPG、WebP、AVIF、BMP、GIF。图片按文件选择器提供的顺序排列，GIF 取静态帧。PDF 与图片最多 60 页，输入总计不超过 80 MB。PDF.js 在本地渲染，页面长边为 1920 像素。透明背景会铺白。
2. 选择「滚动叙事」，点击「放映」。向下滚动时画面停留并渐进缩放，方向键可跨章节。经典翻页仍可使用。勾选自动播放后每 6 秒切换一次。
3. PPTX 可识别的常见数值会自动增长，支持的数据图表用 ECharts SVG 重绘。PDF 和图片中的图表是静态图像。切换「创意重排」后展开「编辑视觉文案与趋势图」，输入 2–8 个逗号分隔的数值（同一单位），可新增动态趋势线。核对原稿后再导出。
4. 产品原型可用多张截图制作。选择「添加交互热点」，在预览中点击位置，再编辑文字和目标页。支持多个热点、跳转和返回。布局变化时请核对热点位置。交互是页面跳转，不会执行原应用操作。
5. 点击「导出 HTML」。两种模式都支持离线打开，文件内嵌原图和脚本。依赖脚本的交互需要在浏览器中打开，聊天工具的文件预览可能禁用脚本。

## 可选的本地 AI

文件解析、预览、主题和导出均无需模型。选择「AI 重排当前页」或「全部页面」后，本机 Qwen 顺序分析每一页。PPT 发送文本片段和符合尺寸限制的首张图片，模型选择标题与版式。PDF 和图片使用页面缩略图及可提取文字生成标题、说明与左右布局。模型可能误读数字或补充原稿未包含的信息，视觉文案可以手动编辑。AI 重排后可切回原稿布局。

开发机适配 Apple Silicon 的 MLX VLM。默认复用本机已有的 4 bit Qwen3-VL-4B-Instruct 权重。其他 Mac 可准备以下目录，或修改 vision.command 与 ai.js 中的路径。

- Python 环境 `~/.palm-skydive/vision`，需安装支持 OpenAI Chat Completions 和 API Key 的 mlx-vlm。
- 模型文件夹 `~/.palm-skydive/qwen`，含完整的 [MLX 量化模型](https://huggingface.co/mlx-community/Qwen3-VL-4B-Instruct-4bit)。
- 在另一个终端执行 `./vision.command`，保持窗口开启。服务只监听 127.0.0.1:18943，随机令牌写入 ~/.slidemotion/key。无需启动任何桌面控制程序。仅用于本机开发，不要将开发服务器暴露到公网。

## 兼容范围

优先使用 PPTX。旧版 PPT 仅尝试读取，异常时请另存为 PPTX。文件上限 80 MB，ZIP 声明解压体积上限 350 MB。请使用可信文件。

- 原稿模式基于元素坐标重建常见文字、图片、简单形状、表格与基础图表。柱线饼图由 ECharts 重绘为 SVG。部分字体、母版、富文本、复杂图表、组合、SmartArt 和媒体可能丢失或走样。
- 创意重排使用 16:9 画布、四种主题、四种入场效果及关闭动效选项。原文件的动画时间轴、宏和交互不保留。密集内容需逐页核对。
- 不上传原稿。导出文件含幻灯片内容，请按原文稿的敏感程度保管。

## 开发与验证

```sh
npm run build
npm test
```

测试依赖本机 Chrome，使用 PptxGenJS 生成两页测试文稿，使用 pdf-lib 生成 PDF，检查布局、表格、滚动、放映、数字、产品换色、多图与离线热点。另可在模型启动后运行 `LOCAL_MODEL=1 npm test` 验证视觉重构。构建结果位于 dist，纯静态部署仅支持非 AI 功能。

使用 React、Tailwind CSS、[pptx-viewer-core](https://github.com/ChristopherVR/ooxml)、JSZip、ECharts、[Reveal.js](https://github.com/hakimel/reveal.js) 和 [GSAP](https://gsap.com/)。固定画布样式 viewport.css 来自 [Frontend Slides](https://github.com/zarazhangrui/frontend-slides)，见 FRONTEND-SLIDES-LICENSE。第三方依赖适用各自的许可证。
