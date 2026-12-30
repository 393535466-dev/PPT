# SlideMotion

把 PowerPoint 转成可离线播放的 HTML。拖入 PPTX → 核对原稿布局或选用创意重排 → 设置主题和动效 → 放映或导出单文件。

![SlideMotion 工作台](docs/workspace.png)

## 运行

使用 Node.js 22.12+ 和 npm。在仓库目录运行以下命令。macOS 也可双击 `start.command`。

```sh
npm ci
npm run dev -- --open
```

建议先用示例的 6 页演示熟悉操作。导入后点击左侧缩略图，或用方向键翻页。放映时点击翻页、用方向键前后切换，Esc 退出嵌入放映。开启自动播放后，每 6 秒一页并循环。导出后可直接将 HTML 文件拷贝到其他电脑用现代浏览器打开，播放器、脚本及已提取的图片均内嵌。编辑状态只保留在当前标签页，刷新或重新导入前请导出。

## 可选的本地 AI

文件解析、预览、主题和导出均无需模型。点击「AI 重排当前页」时，只将当前页最多 55 个文本片段发送到本机模型，由模型选择标题和建议版式。应用校验返回的下标与版式，保留原有正文，密集内容可能退回普通布局。选择原稿布局可切回。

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

测试依赖本机 Chrome，使用 PptxGenJS 生成两页测试文稿，检查布局切换、表格、放映、离线 HTML 翻页和图片加载。构建结果位于 dist，纯静态部署仅支持非 AI 功能。

使用 React、Tailwind CSS、[pptx-viewer-core](https://github.com/ChristopherVR/ooxml)、JSZip、ECharts、[Reveal.js](https://github.com/hakimel/reveal.js) 和 [GSAP](https://gsap.com/)。固定画布样式 viewport.css 来自 [Frontend Slides](https://github.com/zarazhangrui/frontend-slides)，见 FRONTEND-SLIDES-LICENSE。第三方依赖适用各自的许可证。
