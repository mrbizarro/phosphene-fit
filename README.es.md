# phosphene-fit (Español)

[English](./README.md) · [日本語](./README.ja.md) · [简体中文](./README.zh-CN.md) · [Deutsch](./README.de.md) · [Français](./README.fr.md) · **Español** · [한국어](./README.ko.md)

**CLI 100 % offline y sin telemetría** (licencia MIT) para perfilar memoria unificada en Apple Silicon. Inspecciona tu Mac o simula cualquier configuración antes de comprar (`M5 Max 64/128 GB`, `M5 Pro 64 GB`, `M3 Ultra 96/256 GB`) y muestra qué stacks simultáneos de **DaVinci Resolve / Final Cut Pro + LLM local + vídeo/imagen/audio Apple MLX** caben sin swap en SSD.

## Inicio rápido

```bash
# Inspeccionar tu Mac actual offline (Node 18+, 0 dependencias, 0 llamadas de red)
curl -fsSL https://raw.githubusercontent.com/mrbizarro/phosphene-fit/main/bin/phosphene-fit.mjs | node --input-type=module -

# Simular un Mac Studio antes de comprarlo
curl -fsSL https://raw.githubusercontent.com/mrbizarro/phosphene-fit/main/bin/phosphene-fit.mjs | node --input-type=module - --chip "M5 Max" --ram 64

# Listar los 20 chips Apple Silicon medidos (M1 a M6)
curl -fsSL https://raw.githubusercontent.com/mrbizarro/phosphene-fit/main/bin/phosphene-fit.mjs | node --input-type=module - --list-chips
```

## Por qué no basta una calculadora solo para LLM de texto

Nuestras **268.754 mediciones comparables en Apple MLX** (591.109 renders offline totales, CC-BY-4.0) revelan una **penalización real de 1,5× a 2,55× en el mismo chip** cuando se satura el límite GPU por defecto de macOS (~75 %):

- **M5 Pro `24 GB` vs `64 GB`** (LTX-2.5 High 5s 576p): `10m 50s` vs `4m 15s` (**2,55× más lento**)
- **M5 Max `48 GB` vs `64 GB`** (LTX-2.5 Balanced 10s 720p): `11m 00s` vs `4m 20s` (**2,54× más lento**)
- **M4 Max `36 GB` vs `128 GB`** (Hailuo H3 Std 15s Fast): `43m 30s` vs `18m 00s` (**2,42× más lento**)
- **M4 Max `36 GB` vs `64 GB`** (LTX-2.5 Balanced 5s 480p): `2m 25s` vs `1m 10s` (**2,07× más lento**)

## Recursos relacionados

- **Benchmarks en español (20 chips):** [phosphene.video/es/benchmarks/](https://phosphene.video/es/benchmarks/)
- **Planificador de memoria unificada (`48–512 GB`):** [phosphene.video/memory-planner/](https://phosphene.video/memory-planner/)
- **Comparador directo de chips:** [phosphene.video/compare/](https://phosphene.video/compare/)
- **Dataset abierto CC-BY-4.0:** [Hugging Face](https://huggingface.co/datasets/Mrbizarro/apple-silicon-mlx-video-benchmarks)
- **App Mac gratuita (MIT):** [phosphene.video/es/](https://phosphene.video/es/) (`brew install --cask mrbizarro-phosphene`)
