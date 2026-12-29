# phosphene-fit (한국어)

[English](./README.md) · [日本語](./README.ja.md) · [简体中文](./README.zh-CN.md) · [Deutsch](./README.de.md) · [Français](./README.fr.md) · [Español](./README.es.md) · **한국어**

**텔레메트리 제로·100% 오프라인** Apple Silicon 통합 메모리 및 로컬 AI 동시 상주 프로파일링 CLI(MIT 라이선스)입니다. 현재 맥의 칩, 통합 메모리, macOS GPU 고정 메모리 상한(`iogpu.wired_limit_mb`), SSD 여유 공간을 점검하거나 구매 전 사양(`M5 Max 64/128GB`, `M5 Pro 64GB` 등)을 시뮬레이션해 **DaVinci Resolve / Final Cut Pro + 로컬 LLM + Apple MLX 영상·이미지·음성·음악 엔진**이 스왑 없이 함께 돌아가는지 확인합니다.

## 빠른 시작

```bash
# 현재 맥 즉시 오프라인 진단 (Node 18+, 의존성 0, 외부 통신 0)
curl -fsSL https://raw.githubusercontent.com/mrbizarro/phosphene-fit/main/bin/phosphene-fit.mjs | node --input-type=module -

# 구매 전 사양 시뮬레이션
curl -fsSL https://raw.githubusercontent.com/mrbizarro/phosphene-fit/main/bin/phosphene-fit.mjs | node --input-type=module - --chip "M5 Pro" --ram 64

# 20개 Apple Silicon 칩(M1~M6) 실측 속도표 출력
curl -fsSL https://raw.githubusercontent.com/mrbizarro/phosphene-fit/main/bin/phosphene-fit.mjs | node --input-type=module - --list-chips
```

## 텍스트 LLM 계산기만으로 맥을 고르면 안 되는 이유

**268,754건의 동일 조건 Apple MLX 벤치마크(누적 591,109건, CC-BY-4.0)**에서, 같은 칩이라도 통합 메모리가 부족하면 영상 확산 렌더링이 **최대 2.55배 느려지는 병목**이 확인되었습니다:

- **M5 Pro `24GB` vs `64GB`** (LTX-2.5 High 5초 576p): `10분 50초` vs `4분 15초` (**2.55배 느림**)
- **M5 Max `48GB` vs `64GB`** (LTX-2.5 Balanced 10초 720p): `11분 00초` vs `4분 20초` (**2.54배 느림**)
- **M4 Max `36GB` vs `128GB`** (Hailuo H3 Std 15초 Fast): `43분 30초` vs `18분 00초` (**2.42배 느림**)
- **M4 Max `36GB` vs `64GB`** (LTX-2.5 Balanced 5초 480p): `2분 25초` vs `1분 10초` (**2.07배 느림**)

## 관련 리소스

- **한국어 실시간 벤치마크 (20개 칩):** [phosphene.video/ko/benchmarks/](https://phosphene.video/ko/benchmarks/)
- **통합 메모리 플래너 (`48–512 GB`):** [phosphene.video/memory-planner/](https://phosphene.video/memory-planner/)
- **DaVinci Resolve / FCPXML 오프라인 파이프라인:** [phosphene.video/workflows/davinci-resolve/](https://phosphene.video/workflows/davinci-resolve/)
- **오픈 CC-BY-4.0 데이터셋:** [Hugging Face](https://huggingface.co/datasets/Mrbizarro/apple-silicon-mlx-video-benchmarks)
- **무료 MIT 맥 앱:** [phosphene.video/ko/](https://phosphene.video/ko/) (`brew install --cask mrbizarro-phosphene`)
