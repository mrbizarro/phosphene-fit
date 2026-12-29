# phosphene-fit

**English** · [日本語](./README.ja.md) · [简体中文](./README.zh-CN.md) · [Deutsch](./README.de.md) · [Français](./README.fr.md) · [Español](./README.es.md) · [한국어](./README.ko.md)

Zero-telemetry, 100% offline CLI that inspects your Apple Silicon Mac (chip, unified memory, macOS GPU wired limit, free SSD) and shows which local AI video, image, speech, music, LLM, and NLE stacks fit with zero swap.

Runs straight from Node 18+ with **zero dependencies** and **zero network requests**.

## Quick Start

Inspect your own Mac right now:

```bash
npx github:mrbizarro/phosphene-fit
```

On npm 12+ (where `allow-git` defaults to `none`), pass `--allow-git=all` or run directly with Node:

```bash
npx --allow-git=all github:mrbizarro/phosphene-fit
```

```bash
curl -fsSL https://raw.githubusercontent.com/mrbizarro/phosphene-fit/main/bin/phosphene-fit.mjs | node --input-type=module -
```

Simulate any Apple Silicon Mac before buying a $4,000-$10,000 Mac Studio or MacBook Pro:

```bash
npx github:mrbizarro/phosphene-fit --chip "M5 Max" --ram 128
```

Generate a copy-pasteable Markdown readout for Reddit (`r/macstudio`, `r/LocalLLaMA`, `r/AppleSilicon`) or MacRumors:

```bash
npx github:mrbizarro/phosphene-fit --chip "M3 Ultra" --ram 96 --markdown
```

Generate strict machine-readable JSON for scripts, Claude Code, Cursor, or OpenClaw agents:

```bash
npx github:mrbizarro/phosphene-fit --chip "M4" --ram 16 --json
```

List all 20 benchmarked Apple Silicon chips (M1 through M6):

```bash
npx github:mrbizarro/phosphene-fit --list-chips
```

## Why Not a Text-LLM-Only Calculator?

Single-model VRAM calculators only size one language model in isolation. Real Apple Silicon creative workstations run **concurrent multimodal stacks** inside one shared unified memory pool under macOS's default ~75% GPU wired limit:

- macOS kernel + browser/chat desktop shell (`~9 GB`)
- Pro NLE / 3D / photo tools (DaVinci Resolve 4K/8K, Final Cut Pro, Blender, After Effects, Photoshop)
- Local LLM server (Ollama, LM Studio, or oMLX running 14B, 32B, 70B, or 120B+ models in 4-bit weights)
- Local Apple MLX video, image, speech, and music engines ([Phosphene](https://github.com/mrbizarro/Phosphene): LTX-2.5 video+sound, Ideogram 4.6 Dev, FLUX 3 Klein, Ming-Image 0.2 Design RGBA, Qwen-Image-Edit, ACE Music V1 Flash, YuE2, Qwen3-TTS, plus Phosphene Pro Native 1080p and 2K/2.5K upscaling)

When your combined working set crosses macOS's wired limit, your Mac quietly falls back to SSD swap or GPU out-of-memory errors. `phosphene-fit` maps exact zero-swap co-residency ceilings, prints the safe session `sudo sysctl iogpu.wired_limit_mb=<MB>` command for 36 GB+ Macs, and pairs that with real wall-clock p50 Apple MLX medians from the [Phosphene CC-BY-4.0 benchmark dataset](https://phosphene.video/benchmarks/).

## Sample Output

```text
╭──────────────────────────────────────────────────────────────────────────────╮
│  PHOSPHENE FIT v1.0.0  |  Apple Silicon Multimodal AI Memory Profiler        │
│  100% offline · zero telemetry · MIT · github.com/mrbizarro/phosphene-fit    │
╰──────────────────────────────────────────────────────────────────────────────╯

01 / HARDWARE & UNIFIED MEMORY  [SIMULATED]
──────────────────────────────────────────────────────────────────────────────
  Chip              Apple M5 Max  (High-throughput Max unified bus)
  Unified Memory    128 GB  |  128 GB Uncapped Pro Studio
  GPU Wired Limit   96 GB (macOS default ~75% of 128 GB)
  Pool Split        █████████████████████░░░░░░░  96 GB GPU / 32 GB macOS
  Safe Tuned Cap    110 GB (resets on reboot): sudo sysctl iogpu.wired_limit_mb=112640
  Storage Plan      Plan ~30-80 GB SSD for local weights (or external Thunderbolt SSD)
  Tier Milestone    Uncapped Phosphene pro tier (120 GB+), zero dimension limits + 70B LLM triad

02 / MEASURED APPLE MLX SPEED  (p50 wall-clock, model load included)
──────────────────────────────────────────────────────────────────────────────
  Relative Speed    ██████████████░░░░░░░░░░  2.54x vs M4 Max (M4 Max = 1.00x)
  LTX-2.5 5s Video  576p Standard: 1m 20s  |  480p Balanced: 50s  |  720p Standard: 2m 05s
  YuE2 Full Song    1m 35s  (Music Studio offline song median)

03 / LOCAL APPLE MLX ENGINES  (11/11 fit on 128 GB)
──────────────────────────────────────────────────────────────────────────────
  ● LTX-2.5                 MIT    Full 720p/576p resident, zero dimension caps
  ● Ideogram 4.6 Dev        MIT    4K posters + Magic Prompt refs (~9.5 GB)
  ● FLUX 3 Klein            MIT    1024x1024 + up to 10 refs (~11.5 GB)
  ● Ming-Image 0.2 Design   MIT    4 MP transparent RGBA layouts (~10 GB)
  ● Qwen-Image-Edit         MIT    Instruction-driven layered edits (~12 GB)
  ● ACE Music V1 Flash      MIT    48 kHz vocal & instrumental songs (~5.6 GB)
  ● YuE2                    MIT    Offline vocal & instrumental tracks (~11 GB)
  ● Qwen3-TTS               MIT    24-language narration & dialogue (~3.8 GB)
  ● Style LoRA Training     MIT    Full visual style LoRA recipe (~26 GB)
  ● Phosphene Pro 1080p     Pro    Direct 1920x1088 video + sound (3-10 s, ~28 GB)
  ● Phosphene Pro Upscaler  Pro    2560x1440 (QHD 2.5K) + 2048x1152 (2K)

04 / CONCURRENT MULTIMODAL STUDIO STACKS  (NLE + Local LLM + MLX)
──────────────────────────────────────────────────────────────────────────────
  ZERO SWAP   ████░░░░░░░░  47.0 GB ( 37%)  Resolve 4K + Native 1080p LTX
  ZERO SWAP   ████░░░░░░░░  47.5 GB ( 37%)  Local 32B LLM + LTX-2.5 720p
  ZERO SWAP   ██████░░░░░░  67.0 GB ( 52%)  Resolve 4K + 32B LLM + 1080p LTX
  ZERO SWAP   ████████░░░░  89.0 GB ( 70%)  Resolve 4K + 70B LLM + 1080p LTX
  ZERO SWAP   █████████░░░  93.6 GB ( 73%)  Resolve 4K + 32B + 1080p + Image/Audio
  NEEDS 256G  ████████████ 150.5 GB (118%)  Resolve 8K + Blender + 70B + 1080p + 2.5K
  NEEDS 256G  ████████████ 175.9 GB (137%)  Resolve 8K + 120B+ LLM + 1080p + 2.5K
```

## CLI Flags

| Flag | Description |
|---|---|
| `--chip <name>` | Simulate any Apple Silicon chip (`"M1"` through `"M6"`, including Pro / Max / Ultra) |
| `--ram <gb>` | Simulate any unified memory size (`8`, `16`, `18`, `24`, `32`, `36`, `48`, `64`, `96`, `128`, `192`, `256`, `512`) |
| `--json` | Emit clean structured JSON for scripts, CI, Claude Code, Cursor, or MCP agents |
| `--markdown` | Emit copy-pasteable Markdown tables for Reddit, HN, GitHub, and MacRumors |
| `--list-chips` | Display all 20 benchmarked Apple Silicon chips with speed ratios vs M4 Max |
| `--no-color` | Disable ANSI colors (also respects `NO_COLOR=1`) |
| `-h`, `--help` | Print CLI help |
| `-v`, `--version` | Print version |

## Privacy & Zero Telemetry

The entire CLI lives in a single readable ESM file ([`bin/phosphene-fit.mjs`](./bin/phosphene-fit.mjs)) using only Node built-ins (`node:os`, `node:child_process`, `node:process`). It reads:

- `os.platform()`, `os.arch()`, `os.totalmem()`
- `sysctl -n machdep.cpu.brand_string`
- `sysctl -n iogpu.wired_limit_mb`
- `df -k /`

It makes **zero** HTTP/DNS/socket calls, writes **zero** files, and collects **zero** analytics.

## Related Resources

- **Interactive Memory Planner:** [phosphene.video/memory-planner/](https://phosphene.video/memory-planner/)
- **Head-to-Head Chip & RTX 5090 Showdown:** [phosphene.video/compare/](https://phosphene.video/compare/)
- **Apple Silicon Benchmarks (CC-BY-4.0):** [phosphene.video/benchmarks/](https://phosphene.video/benchmarks/)
- **Production Workflows:** [phosphene.video/workflows/](https://phosphene.video/workflows/)
- **Offline Security & Air-Gap Architecture:** [phosphene.video/security/](https://phosphene.video/security/)
- **Free Offline Mac App (MIT):** [phosphene.video/download/](https://phosphene.video/download/) (`brew install --cask mrbizarro-phosphene`)
- **Phosphene Source Code:** [github.com/mrbizarro/Phosphene](https://github.com/mrbizarro/Phosphene)

## License

MIT - Mr. Bizarro
