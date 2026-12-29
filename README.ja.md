# phosphene-fit (日本語)

[English](./README.md) · **日本語** · [简体中文](./README.zh-CN.md) · [Deutsch](./README.de.md) · [Français](./README.fr.md) · [Español](./README.es.md) · [한국어](./README.ko.md)

**通信ゼロ・テレメトリゼロ・完全オフライン**で動作する Apple Silicon Mac 専用のユニファイドメモリ＆ローカルAI同時常駐診断CLIです。

手元のMac（チップ名・ユニファイドメモリ容量・macOSのGPUワイヤードメモリ上限・SSD空き容量）を読み取るか、購入前の構成（例：`M5 Max 64GB` vs `128GB`、`M5 Pro 64GB`、`M3 Ultra 96GB`）をシミュレーションし、**DaVinci Resolve / Final Cut Pro ＋ ローカルLLM ＋ Apple MLX動画・画像・音声・音楽エンジン**がスワップなしで同時動作するかどうかを瞬時に判定します。

## クイックスタート

```bash
# 手元のMacを今すぐ診断（Node 18+、依存パッケージゼロ、外部通信ゼロ）
curl -fsSL https://raw.githubusercontent.com/mrbizarro/phosphene-fit/main/bin/phosphene-fit.mjs | node --input-type=module -

# 購入前に「M5 Max 64GB」や「M5 Pro 64GB」をシミュレーション
curl -fsSL https://raw.githubusercontent.com/mrbizarro/phosphene-fit/main/bin/phosphene-fit.mjs | node --input-type=module - --chip "M5 Max" --ram 64

# 20種類のApple Silicon（M1〜M5 Ultra / M6）実測速度一覧を表示
curl -fsSL https://raw.githubusercontent.com/mrbizarro/phosphene-fit/main/bin/phosphene-fit.mjs | node --input-type=module - --list-chips

# JSON出力（Claude Code / Cursor / MCP / 自動化スクリプト向け）
curl -fsSL https://raw.githubusercontent.com/mrbizarro/phosphene-fit/main/bin/phosphene-fit.mjs | node --input-type=module - --chip "M5 Max" --ram 128 --json
```

## なぜLLM単体計算機ではなく `phosphene-fit` が必要か

268,754件の厳密比較ベンチマーク（累計591,109件のApple MLX実測、CC-BY-4.0）では、**同じチップでもユニファイドメモリが不足すると動画拡散モデルの実測時間が1.5倍〜2.55倍遅くなる「RAM不足税」**が明確に観測されています：

- **M5 Pro `24GB` vs `64GB`**（LTX-2.5 High 5秒 576p）: `10分50秒` vs `4分15秒`（**2.55倍遅い**）
- **M5 Max `48GB` vs `64GB`**（LTX-2.5 Balanced 10秒 720p）: `11分00秒` vs `4分20秒`（**2.54倍遅い**）
- **M4 Max `36GB` vs `128GB`**（Hailuo H3 Std 15秒 Fast）: `43分30秒` vs `18分00秒`（**2.42倍遅い**）
- **M4 Max `36GB` vs `64GB`**（LTX-2.5 Balanced 5秒 480p）: `2分25秒` vs `1分10秒`（**2.07倍遅い**）

`phosphene-fit` は、macOSの標準GPU上限（約75%）を超えずに同時起動できるスタジオ構成と、安全なセッション調整コマンド（`sudo sysctl iogpu.wired_limit_mb=...`）を提示します。

## 関連リソース

- **日本語ベンチマーク観測所（20チップ実測）:** [phosphene.video/ja/benchmarks/](https://phosphene.video/ja/benchmarks/)
- **インタラクティブ・メモリプランナー (`48–512 GB`):** [phosphene.video/memory-planner/](https://phosphene.video/memory-planner/)
- **チップ別直接比較（M5 Max vs M3 Ultra / RTX 5090）:** [phosphene.video/compare/](https://phosphene.video/compare/)
- **DaVinci Resolve / FCPXML 1.11 オフライン連携:** [phosphene.video/workflows/davinci-resolve/](https://phosphene.video/workflows/davinci-resolve/)
- **CC-BY-4.0 公開データセット:** [Hugging Face](https://huggingface.co/datasets/Mrbizarro/apple-silicon-mlx-video-benchmarks)
- **無料MIT Macアプリ（Homebrew対応）:** [phosphene.video/ja/](https://phosphene.video/ja/) (`brew install --cask mrbizarro-phosphene`)
