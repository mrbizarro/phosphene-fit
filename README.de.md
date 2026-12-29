# phosphene-fit (Deutsch)

[English](./README.md) · [日本語](./README.ja.md) · [简体中文](./README.zh-CN.md) · **Deutsch** · [Français](./README.fr.md) · [Español](./README.es.md) · [한국어](./README.ko.md)

**Telemetriefreie, 100 % offline laufende CLI** für Apple Silicon Macs (MIT-Lizenz). Sie liest Chip, Unified Memory, macOS-GPU-Wired-Limit und freien SSD-Speicher aus — oder simuliert Wunschkonfigurationen vor dem Kauf — und zeigt exakt, welche Kombinationen aus **DaVinci Resolve / Final Cut Pro, lokalem LLM und Apple-MLX-Video/Bild/Audio-Modellen** ohne SSD-Swap laufen.

## Schnellstart

```bash
# Eigenen Mac sofort offline prüfen (Node 18+, 0 Abhängigkeiten, 0 Netzwerkanfragen)
curl -fsSL https://raw.githubusercontent.com/mrbizarro/phosphene-fit/main/bin/phosphene-fit.mjs | node --input-type=module -

# Mac Studio vor der Beschaffung simulieren
curl -fsSL https://raw.githubusercontent.com/mrbizarro/phosphene-fit/main/bin/phosphene-fit.mjs | node --input-type=module - --chip "M5 Max" --ram 128

# Alle 20 gemessenen Apple-Silicon-Chips (M1 bis M6) auflisten
curl -fsSL https://raw.githubusercontent.com/mrbizarro/phosphene-fit/main/bin/phosphene-fit.mjs | node --input-type=module - --list-chips
```

## Warum reine LLM-Rechner bei lokaler Video-KI täuschen

Unsere CC-BY-4.0-Auswertung aus **591.109 Offline-Renders (268.754 vergleichbare Messungen)** zeigt eine klare **„RAM-Starvation-Steuer“ auf identischem Silizium**:

- **M5 Pro `24 GB` vs `64 GB`** (LTX-2.5 High 5s 576p): `10m 50s` vs `4m 15s` (**2,55× langsamer**)
- **M5 Max `48 GB` vs `64 GB`** (LTX-2.5 Balanced 10s 720p): `11m 00s` vs `4m 20s` (**2,54× langsamer**)
- **M4 Max `36 GB` vs `128 GB`** (Hailuo H3 Std 15s Fast): `43m 30s` vs `18m 00s` (**2,42× langsamer**)
- **M4 Max `36 GB` vs `64 GB`** (LTX-2.5 Balanced 5s 480p): `2m 25s` vs `1m 10s` (**2,07× langsamer**)

`phosphene-fit` berechnet Co-Residency-Limits unter dem macOS-~75-%-Standardlimit und gibt den sicheren Session-Befehl `sudo sysctl iogpu.wired_limit_mb=...` aus.

## Weiterführende Links

- **Deutsche Benchmarks (20 Chips):** [phosphene.video/de/benchmarks/](https://phosphene.video/de/benchmarks/)
- **Air-Gap, NDA & DSGVO-Prüfung:** [phosphene.video/security/](https://phosphene.video/security/)
- **Unified-Memory-Planer (`48–512 GB`):** [phosphene.video/memory-planner/](https://phosphene.video/memory-planner/)
- **Offener CC-BY-4.0-Datensatz:** [Hugging Face](https://huggingface.co/datasets/Mrbizarro/apple-silicon-mlx-video-benchmarks)
- **Kostenlose MIT-Mac-App:** [phosphene.video/de/](https://phosphene.video/de/) (`brew install --cask mrbizarro-phosphene`)
