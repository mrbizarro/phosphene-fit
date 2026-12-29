# phosphene-fit (Français)

[English](./README.md) · [日本語](./README.ja.md) · [简体中文](./README.zh-CN.md) · [Deutsch](./README.de.md) · **Français** · [Español](./README.es.md) · [한국어](./README.ko.md)

**CLI 100 % hors ligne et sans télémétrie** (licence MIT) pour profiler la mémoire unifiée Apple Silicon. Elle inspecte votre Mac ou simule n'importe quelle configuration avant achat (`M5 Max 64/128 Go`, `M5 Pro 64 Go`, `M3 Ultra 96/256 Go`) afin de vérifier quels stacks **DaVinci Resolve / Final Cut Pro + LLM local + moteurs vidéo/image/audio Apple MLX** tiennent sans swap.

## Démarrage rapide

```bash
# Profiler votre Mac actuel hors ligne (Node 18+, 0 dépendance, 0 appel réseau)
curl -fsSL https://raw.githubusercontent.com/mrbizarro/phosphene-fit/main/bin/phosphene-fit.mjs | node --input-type=module -

# Simuler un Mac Studio avant achat
curl -fsSL https://raw.githubusercontent.com/mrbizarro/phosphene-fit/main/bin/phosphene-fit.mjs | node --input-type=module - --chip "M5 Max" --ram 64

# Afficher les 20 puces Apple Silicon mesurées (M1 à M6)
curl -fsSL https://raw.githubusercontent.com/mrbizarro/phosphene-fit/main/bin/phosphene-fit.mjs | node --input-type=module - --list-chips
```

## Pourquoi un calculateur LLM seul ne suffit pas

Nos **268 754 rendus comparables Apple MLX** (591 109 rendus hors ligne au total, CC-BY-4.0) révèlent une **taxe mémoire unifiée de 1,5× à 2,55× sur la même puce** lorsque le plafond GPU macOS (~75 %) est saturé :

- **M5 Pro `24 Go` vs `64 Go`** (LTX-2.5 High 5s 576p) : `10m 50s` vs `4m 15s` (**2,55× plus lent**)
- **M5 Max `48 Go` vs `64 Go`** (LTX-2.5 Balanced 10s 720p) : `11m 00s` vs `4m 20s` (**2,54× plus lent**)
- **M4 Max `36 Go` vs `128 Go`** (Hailuo H3 Std 15s Fast) : `43m 30s` vs `18m 00s` (**2,42× plus lent**)
- **M4 Max `36 Go` vs `64 Go`** (LTX-2.5 Balanced 5s 480p) : `2m 25s` vs `1m 10s` (**2,07× plus lent**)

## Ressources liées

- **Benchmarks Apple Silicon en français :** [phosphene.video/fr/benchmarks/](https://phosphene.video/fr/benchmarks/)
- **Planificateur mémoire (`48–512 Go`) :** [phosphene.video/memory-planner/](https://phosphene.video/memory-planner/)
- **Pipeline DaVinci Resolve / FCPXML 1.11 :** [phosphene.video/workflows/davinci-resolve/](https://phosphene.video/workflows/davinci-resolve/)
- **Dataset CC-BY-4.0 :** [Hugging Face](https://huggingface.co/datasets/Mrbizarro/apple-silicon-mlx-video-benchmarks)
- **Application Mac gratuite (MIT) :** [phosphene.video/fr/](https://phosphene.video/fr/) (`brew install --cask mrbizarro-phosphene`)
