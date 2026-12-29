# phosphene-fit (简体中文)

[English](./README.md) · [日本語](./README.ja.md) · **简体中文** · [Deutsch](./README.de.md) · [Français](./README.fr.md) · [Español](./README.es.md) · [한국어](./README.ko.md)

**零遥测、零联网、100% 离线运行**的 Apple Silicon Mac 统一内存与多模态本地 AI 并发检测命令行工具（MIT 开源）。

自动检测当前 Mac（芯片型号、统一内存、macOS GPU 锁定内存上限、可用 SSD 空间）或模拟任意待购配置（例如 `M5 Max 64GB` 对比 `128GB`、`M5 Pro 64GB`、`M3 Ultra 96GB`），清晰告诉你 **DaVinci Resolve / Final Cut Pro + 本地 LLM + Apple MLX 视频/图像/语音/音乐引擎** 能否零 Swap 并发常驻。

## 快速开始

```bash
# 离线检测当前 Mac（Node 18+，零依赖，零网络请求）
curl -fsSL https://raw.githubusercontent.com/mrbizarro/phosphene-fit/main/bin/phosphene-fit.mjs | node --input-type=module -

# 下单前模拟任意 Mac 配置
curl -fsSL https://raw.githubusercontent.com/mrbizarro/phosphene-fit/main/bin/phosphene-fit.mjs | node --input-type=module - --chip "M5 Max" --ram 64

# 查看全部 20 款 Apple Silicon（M1 至 M5 Ultra / M6）实测速度榜
curl -fsSL https://raw.githubusercontent.com/mrbizarro/phosphene-fit/main/bin/phosphene-fit.mjs | node --input-type=module - --list-chips

# 输出 JSON（适用于 Claude Code / Cursor / MCP 自动化脚本）
curl -fsSL https://raw.githubusercontent.com/mrbizarro/phosphene-fit/main/bin/phosphene-fit.mjs | node --input-type=module - --chip "M5 Max" --ram 128 --json
```

## 为什么不能只靠 LLM 显存计算器选 Mac？

基于 **591,109 次离线 Apple MLX 渲染（268,754 次同条件严格对照，CC-BY-4.0）** 的实测证明，在本地 AI 视频扩散场景中，**同一颗芯片如果统一内存偏紧，速度会直接慢 1.5–2.55 倍**：

- **M5 Pro `24GB` vs `64GB`**（LTX-2.5 High 5s 576p）：`10分50秒` vs `4分15秒`（**慢 2.55 倍**）
- **M5 Max `48GB` vs `64GB`**（LTX-2.5 Balanced 10s 720p）：`11分00秒` vs `4分20秒`（**慢 2.54 倍**）
- **M4 Max `36GB` vs `128GB`**（Hailuo H3 Std 15s Fast）：`43分30秒` vs `18分00秒`（**慢 2.42 倍**）
- **M4 Max `36GB` vs `64GB`**（LTX-2.5 Balanced 5s 480p）：`2分25秒` vs `1分10秒`（**慢 2.07 倍**）

`phosphene-fit` 会计算各工作流在 macOS 默认 ~75% GPU 上限下的实际占用，并给出适合你内存档位的安全 `sudo sysctl iogpu.wired_limit_mb=...` 调优命令。

## 相关资源

- **中文实时基准观测站（20 款芯片）：** [phosphene.video/zh/benchmarks/](https://phosphene.video/zh/benchmarks/) · [繁體中文](https://phosphene.video/zh-hant/benchmarks/)
- **交互式内存规划器（48–512 GB）：** [phosphene.video/memory-planner/](https://phosphene.video/memory-planner/)
- **芯片正面对比（M5 Max vs M3 Ultra / RTX 5090）：** [phosphene.video/compare/](https://phosphene.video/compare/)
- **开源 CC-BY-4.0 数据集：** [Hugging Face](https://huggingface.co/datasets/Mrbizarro/apple-silicon-mlx-video-benchmarks)
- **免费 MIT Mac 本地工作室（v5.2.26 起支持 ModelScope / hf-mirror.com 镜像与断点续传）：** [phosphene.video/zh/](https://phosphene.video/zh/)
