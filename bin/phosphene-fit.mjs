#!/usr/bin/env node
/**
 * phosphene-fit
 * Zero-telemetry, 100% offline Apple Silicon unified memory and multimodal AI
 * co-residency profiler.
 *
 * Inspects your Mac (chip, unified RAM, macOS GPU wired ceiling, free SSD) or
 * simulates any Apple Silicon spec before buying. Makes zero network calls.
 *
 * MIT License - Mr. Bizarro (https://phosphene.video)
 */

import os from 'node:os';
import { execFileSync } from 'node:child_process';
import process from 'node:process';

const VERSION = '1.0.0';
const PLANNER_BASE = 'https://phosphene.video/memory-planner/';

// Standard Apple Silicon unified memory tiers (GB).
const STANDARD_RAM_GB = [8, 16, 18, 24, 32, 36, 48, 64, 96, 128, 192, 256, 512];

// macOS default ~75% GPU wired limit and safe session sysctl tuning ceilings.
// Safe ceilings leave kernel and WindowServer headroom and reset on reboot.
const RAM_TIER_META = {
  8: {
    wiredDefaultGb: 6,
    wiredTunedGb: 6,
    wiredTunedMb: 6144,
    recommendSysctl: false,
    tierLabel: '8 GB Entry Compact',
    milestone: 'Compact LTX-2.5 (640x384, 3 s) & Ideogram 4.6 (1024x1024)',
    summary: 'Compact offline drafting with heavy apps closed.',
  },
  16: {
    wiredDefaultGb: 12,
    wiredTunedGb: 13,
    wiredTunedMb: 13312,
    recommendSysctl: false,
    tierLabel: '16 GB Solo Starter',
    milestone: 'LTX-2.5 576p (streamed), FLUX 3 Klein, Ming 1 MP, YuE2, Qwen3-TTS',
    summary: 'Run one local MLX engine at a time with heavy desktop apps closed.',
  },
  18: {
    wiredDefaultGb: 13.5,
    wiredTunedGb: 15,
    wiredTunedMb: 15360,
    recommendSysctl: false,
    tierLabel: '18 GB Solo Plus',
    milestone: 'Adds ACE Music V1 Flash (48 kHz) alongside single-task video & stills',
    summary: 'Single-task video, image, speech, and 48 kHz music with extra breathing room.',
  },
  24: {
    wiredDefaultGb: 18,
    wiredTunedGb: 20,
    wiredTunedMb: 20480,
    recommendSysctl: false,
    tierLabel: '24 GB Creative Solo',
    milestone: 'LTX-2.5 720p (5 s), FLUX 3 multi-ref, Qwen-Image-Edit, 4K Ideogram, 4 MP Ming',
    summary: 'Solid single-workflow tier for 720p video and full multi-reference image tools.',
  },
  32: {
    wiredDefaultGb: 24,
    wiredTunedGb: 27,
    wiredTunedMb: 27648,
    recommendSysctl: false,
    tierLabel: '32 GB Heavy Solo',
    milestone: 'Unthrottled LTX-2.5 576p resident alongside light desktop tools or a 14B LLM',
    summary: 'Comfortable solo drafting with room for light photo tools or a local 14B assistant.',
  },
  36: {
    wiredDefaultGb: 27,
    wiredTunedGb: 30,
    wiredTunedMb: 30720,
    recommendSysctl: true,
    tierLabel: '36 GB Fast Max Starter',
    milestone: 'Fast Max GPU throughput, just below the 48 GB Native 1080p LTX Pro floor',
    summary: 'High GPU throughput for solo jobs; tuning wired limit helps heavy photo/image desks.',
  },
  48: {
    wiredDefaultGb: 36,
    wiredTunedGb: 40,
    wiredTunedMb: 40960,
    recommendSysctl: true,
    tierLabel: '48 GB Studio Entry',
    milestone: 'Phosphene Pro Native 1080p LTX, full Style LoRA training, FCP 4K + LTX 720p',
    summary: 'First tier for Native 1080p LTX Pro and zero-swap NLE + 720p co-residency.',
  },
  64: {
    wiredDefaultGb: 48,
    wiredTunedGb: 54,
    wiredTunedMb: 55296,
    recommendSysctl: true,
    tierLabel: '64 GB Dual-App Studio',
    milestone: 'Phosphene Pro 2K Upscaler + Resolve 4K + 1080p LTX (or 32B LLM + 720p)',
    summary: 'Two heavy studio apps resident together with zero swap.',
  },
  96: {
    wiredDefaultGb: 72,
    wiredTunedGb: 82,
    wiredTunedMb: 83968,
    recommendSysctl: true,
    tierLabel: '96 GB Commercial Triad',
    milestone: 'Phosphene Pro 2.5K QHD Upscaler + Resolve 4K + 32B LLM + Native 1080p LTX',
    summary: 'First zero-swap commercial triad: NLE + 32B coding LLM + Native 1080p video.',
  },
  128: {
    wiredDefaultGb: 96,
    wiredTunedGb: 110,
    wiredTunedMb: 112640,
    recommendSysctl: true,
    tierLabel: '128 GB Uncapped Pro Studio',
    milestone: 'Uncapped Phosphene pro tier (120 GB+), zero dimension limits + 70B LLM triad',
    summary: 'Holds Resolve 4K + 70B local LLM + Native 1080p LTX (or full multimodal suite) zero-swap.',
  },
  192: {
    wiredDefaultGb: 144,
    wiredTunedGb: 168,
    wiredTunedMb: 172032,
    recommendSysctl: true,
    tierLabel: '192 GB Ultra Post Suite',
    milestone: '8K Resolve + 70B LLM + Native 1080p video + 2.5K QHD upscaling',
    summary: 'Heavy post-production workstation for multi-engine video and 70B reasoning.',
  },
  256: {
    wiredDefaultGb: 192,
    wiredTunedGb: 224,
    wiredTunedMb: 229376,
    recommendSysctl: true,
    tierLabel: '256 GB Ultra Agency Monster',
    milestone: '8K VFX + 120B+ frontier local LLM + full MLX suite at 800+ GB/s bandwidth',
    summary: 'Zero-swap 8K VFX, Blender/AE, 120B+ reasoning, and full MLX studio together.',
  },
  512: {
    wiredDefaultGb: 384,
    wiredTunedGb: 464,
    wiredTunedMb: 475136,
    recommendSysctl: true,
    tierLabel: '512 GB Production House',
    milestone: 'Dual 120B+ & 70B local LLM servers + 8K Fusion + complete MLX studio',
    summary: 'Multi-server local studio with massive headroom for simultaneous frontier stacks.',
  },
};

// Empirical Apple Silicon MLX benchmark medians (p50 wall-clock seconds, model loading included).
// Source: Phosphene CC-BY-4.0 Apple Silicon dataset (https://phosphene.video/benchmarks/).
// speedX is exact relative MLX speed vs M4 Max = 1.00x.
const CHIPS = {
  'M1': {
    gen: 1,
    family: 'base',
    ramOptions: [8, 16],
    defaultRam: 16,
    speedX: 0.15,
    ltx5s576p: null,
    ltx5s576pBal: 1650,
    ltx5s480p: 780,
    ltx5s720p: 2970,
    songSec: 330,
    bandwidth: '68 GB/s entry unified bus',
  },
  'M1 Pro': {
    gen: 1,
    family: 'Pro',
    ramOptions: [16, 32],
    defaultRam: 16,
    speedX: 0.32,
    ltx5s576p: 540,
    ltx5s576pBal: 680,
    ltx5s480p: 360,
    ltx5s720p: 1020,
    songSec: 520,
    bandwidth: '200 GB/s mid-tier unified bus',
  },
  'M1 Max': {
    gen: 1,
    family: 'Max',
    ramOptions: [32, 64],
    defaultRam: 64,
    speedX: 0.50,
    ltx5s576p: 350,
    ltx5s576pBal: 380,
    ltx5s480p: 210,
    ltx5s720p: 690,
    songSec: 290,
    bandwidth: '400 GB/s high-throughput Max bus',
  },
  'M1 Ultra': {
    gen: 1,
    family: 'Ultra',
    ramOptions: [64, 128],
    defaultRam: 128,
    speedX: 0.97,
    ltx5s576p: null,
    ltx5s576pBal: 195,
    ltx5s480p: null,
    ltx5s720p: 240,
    songSec: 70,
    bandwidth: '800 GB/s dual-die Ultra bus',
  },
  'M2': {
    gen: 2,
    family: 'base',
    ramOptions: [8, 16, 24],
    defaultRam: 16,
    speedX: 0.20,
    ltx5s576p: 1470,
    ltx5s576pBal: 1160,
    ltx5s480p: 630,
    ltx5s720p: 2940,
    songSec: 155,
    bandwidth: '100 GB/s entry unified bus',
  },
  'M2 Pro': {
    gen: 2,
    family: 'Pro',
    ramOptions: [16, 32],
    defaultRam: 32,
    speedX: 0.42,
    ltx5s576p: 520,
    ltx5s576pBal: 490,
    ltx5s480p: 280,
    ltx5s720p: 760,
    songSec: 170,
    bandwidth: '200 GB/s mid-tier unified bus',
  },
  'M2 Max': {
    gen: 2,
    family: 'Max',
    ramOptions: [32, 64, 96],
    defaultRam: 64,
    speedX: 0.70,
    ltx5s576p: 230,
    ltx5s576pBal: 255,
    ltx5s480p: 165,
    ltx5s720p: 410,
    songSec: 240,
    bandwidth: '400 GB/s high-throughput Max bus',
  },
  'M2 Ultra': {
    gen: 2,
    family: 'Ultra',
    ramOptions: [64, 128, 192],
    defaultRam: 128,
    speedX: 1.11,
    ltx5s576p: null,
    ltx5s576pBal: 145,
    ltx5s480p: null,
    ltx5s720p: 210,
    songSec: 380,
    bandwidth: '800 GB/s dual-die Ultra bus',
  },
  'M3': {
    gen: 3,
    family: 'base',
    ramOptions: [8, 16, 24],
    defaultRam: 16,
    speedX: 0.19,
    ltx5s576p: 1010,
    ltx5s576pBal: 1260,
    ltx5s480p: 700,
    ltx5s720p: null,
    songSec: 420,
    bandwidth: '100 GB/s entry unified bus',
  },
  'M3 Pro': {
    gen: 3,
    family: 'Pro',
    ramOptions: [18, 36],
    defaultRam: 36,
    speedX: 0.46,
    ltx5s576p: 470,
    ltx5s576pBal: 420,
    ltx5s480p: 260,
    ltx5s720p: 950,
    songSec: 260,
    bandwidth: '150 GB/s mid-tier unified bus',
  },
  'M3 Max': {
    gen: 3,
    family: 'Max',
    ramOptions: [36, 48, 64, 96, 128],
    defaultRam: 64,
    speedX: 0.75,
    ltx5s576p: 245,
    ltx5s576pBal: 250,
    ltx5s480p: 155,
    ltx5s720p: 390,
    songSec: 300,
    bandwidth: '300-400 GB/s high-throughput Max bus',
  },
  'M3 Ultra': {
    gen: 3,
    family: 'Ultra',
    ramOptions: [96, 256, 512],
    defaultRam: 96,
    speedX: 1.75,
    ltx5s576p: 105,
    ltx5s576pBal: 110,
    ltx5s480p: 110,
    ltx5s720p: 165,
    songSec: 55,
    bandwidth: '819 GB/s dual-die Ultra bus',
  },
  'M4': {
    gen: 4,
    family: 'base',
    ramOptions: [16, 24, 32],
    defaultRam: 16,
    speedX: 0.26,
    ltx5s576p: 990,
    ltx5s576pBal: 810,
    ltx5s480p: 470,
    ltx5s720p: 1470,
    songSec: 340,
    bandwidth: '120 GB/s entry unified bus',
  },
  'M4 Pro': {
    gen: 4,
    family: 'Pro',
    ramOptions: [24, 48, 64],
    defaultRam: 48,
    speedX: 0.54,
    ltx5s576p: 350,
    ltx5s576pBal: 340,
    ltx5s480p: 215,
    ltx5s720p: 540,
    songSec: 225,
    bandwidth: '273 GB/s mid-tier unified bus',
  },
  'M4 Max': {
    gen: 4,
    family: 'Max',
    ramOptions: [36, 48, 64, 128],
    defaultRam: 64,
    speedX: 1.00,
    ltx5s576p: 205,
    ltx5s576pBal: 195,
    ltx5s480p: 125,
    ltx5s720p: 285,
    songSec: 155,
    bandwidth: '410-546 GB/s high-throughput Max bus',
  },
  'M5': {
    gen: 5,
    family: 'base',
    ramOptions: [16, 24, 32],
    defaultRam: 24,
    speedX: 0.56,
    ltx5s576p: 460,
    ltx5s576pBal: 410,
    ltx5s480p: 225,
    ltx5s720p: 660,
    songSec: 330,
    bandwidth: 'Next-gen entry unified bus',
  },
  'M5 Pro': {
    gen: 5,
    family: 'Pro',
    ramOptions: [24, 48, 64],
    defaultRam: 48,
    speedX: 1.41,
    ltx5s576p: 155,
    ltx5s576pBal: 150,
    ltx5s480p: 100,
    ltx5s720p: 235,
    songSec: 95,
    bandwidth: 'High-bandwidth Pro unified bus',
  },
  'M5 Max': {
    gen: 5,
    family: 'Max',
    ramOptions: [36, 48, 64, 128],
    defaultRam: 128,
    speedX: 2.54,
    ltx5s576p: 80,
    ltx5s576pBal: 80,
    ltx5s480p: 50,
    ltx5s720p: 125,
    songSec: 95,
    bandwidth: 'High-throughput Max unified bus',
  },
  'M5 Ultra': {
    gen: 5,
    family: 'Ultra',
    ramOptions: [96, 256],
    defaultRam: 256,
    speedX: 4.51,
    ltx5s576p: 45,
    ltx5s576pBal: 45,
    ltx5s480p: 30,
    ltx5s720p: 75,
    songSec: 90,
    bandwidth: '800+ GB/s dual-die Ultra bus',
  },
  'M6': {
    gen: 6,
    family: 'base',
    ramOptions: [16, 24, 32],
    defaultRam: 24,
    speedX: 0.77,
    ltx5s576p: 270,
    ltx5s576pBal: 255,
    ltx5s480p: 155,
    ltx5s720p: 390,
    songSec: 560,
    bandwidth: 'Next-gen entry unified bus',
  },
};

// Worldwide local Apple MLX engines in Phosphene.
const MLX_ENGINES = [
  {
    id: 'ltx25',
    name: 'LTX-2.5',
    modality: 'Video + Sound',
    minGb: 8,
    fullGb: 24,
    diskGb: 27.5,
    license: 'Free (MIT)',
    pro: false,
    describe: (ram) => {
      if (ram >= 128) return 'Full 720p/576p resident, zero dimension caps';
      if (ram >= 48) return 'Full 720p (3-10 s) + 576p resident';
      if (ram >= 24) return '720p (5 s) + 576p (10 s) with sound';
      if (ram >= 16) return '1024x576 (up to 10 s) streamed';
      return 'Compact 640x384 (up to 3 s)';
    },
  },
  {
    id: 'ideogram46',
    name: 'Ideogram 4.6 Dev',
    modality: 'Image / 4K Type',
    minGb: 8,
    fullGb: 24,
    diskGb: 15.4,
    license: 'Free (MIT)',
    pro: false,
    describe: (ram) => {
      if (ram >= 24) return '4K posters + Magic Prompt refs (~9.5 GB)';
      if (ram >= 16) return 'High 2 MP + Magic Prompt refs';
      return 'Compact 1024x1024 (~2.2 GB)';
    },
  },
  {
    id: 'flux3',
    name: 'FLUX 3 Klein',
    modality: 'Image Multi-Ref',
    minGb: 16,
    fullGb: 24,
    diskGb: 9.9,
    license: 'Free (MIT)',
    pro: false,
    describe: (ram) => {
      if (ram >= 24) return '1024x1024 + up to 10 refs (~11.5 GB)';
      return '768x768 single-ref (~7.5 GB)';
    },
  },
  {
    id: 'ming02',
    name: 'Ming-Image 0.2 Design',
    modality: 'RGBA Graphics',
    minGb: 16,
    fullGb: 24,
    diskGb: 33.9,
    license: 'Free / Pro 2.2x',
    pro: false,
    describe: (ram) => {
      if (ram >= 24) return '4 MP transparent RGBA layouts (~10 GB)';
      return '1 MP transparent RGBA (streamed)';
    },
  },
  {
    id: 'qwenedit',
    name: 'Qwen-Image-Edit',
    modality: 'Layered Edits',
    minGb: 24,
    fullGb: 24,
    diskGb: 18.0,
    license: 'Free (MIT)',
    pro: false,
    describe: () => 'Instruction-driven layered edits (~12 GB)',
  },
  {
    id: 'acemusic',
    name: 'ACE Music V1 Flash',
    modality: '48 kHz Songs',
    minGb: 18,
    fullGb: 18,
    diskGb: 10.7,
    license: 'Free (MIT)',
    pro: false,
    describe: () => '48 kHz vocal & instrumental songs (~5.6 GB)',
  },
  {
    id: 'yue2',
    name: 'YuE2',
    modality: 'Full Songs',
    minGb: 16,
    fullGb: 16,
    diskGb: 11.0,
    license: 'Free (MIT)',
    pro: false,
    describe: () => 'Offline vocal & instrumental tracks (~11 GB)',
  },
  {
    id: 'qwentts',
    name: 'Qwen3-TTS',
    modality: 'Speech (24 lang)',
    minGb: 16,
    fullGb: 16,
    diskGb: 6.0,
    license: 'Free (MIT)',
    pro: false,
    describe: () => '24-language narration & dialogue (~3.8 GB)',
  },
  {
    id: 'stylelora',
    name: 'Style LoRA Training',
    modality: 'MLX Fine-Tune',
    minGb: 24,
    fullGb: 48,
    diskGb: 29.0,
    license: 'Free (MIT)',
    pro: false,
    describe: (ram) => {
      if (ram >= 48) return 'Full visual style LoRA recipe (~26 GB)';
      return 'Compact style LoRA profile';
    },
  },
  {
    id: 'pro1080p',
    name: 'Phosphene Pro 1080p',
    modality: 'Native 1080p LTX',
    minGb: 48,
    fullGb: 48,
    diskGb: 27.5,
    license: 'Phosphene Pro',
    pro: true,
    describe: () => 'Direct 1920x1088 video + sound (3-10 s, ~28 GB)',
  },
  {
    id: 'proupscale',
    name: 'Phosphene Pro Upscaler',
    modality: '2K / 2.5K Video',
    minGb: 64,
    fullGb: 96,
    diskGb: 4.0,
    license: 'Phosphene Pro',
    pro: true,
    describe: (ram) => {
      if (ram >= 96) return '2560x1440 (QHD 2.5K) + 2048x1152 (2K)';
      return '2048x1152 (2K) finishing pass (~24 GB)';
    },
  },
];

// Concurrent multimodal studio stacks grounded in Phosphene Memory Planner footprints.
// Baseline: macOS = 5.5 GB, Browser/Slack/Finder shell = 3.5 GB.
const STUDIO_STACKS = [
  {
    id: 'compact-8',
    name: 'Compact Image: macOS (trimmed) + Ideogram 4.6 (1024x1024)',
    shortName: 'macOS + Ideogram 4.6 Compact',
    components: ['macOS compact (3.6)', 'Ideogram 4.6 compact (2.2)'],
    activeGb: 5.8,
    minMacGb: 8,
    recommendedRam: 8,
    plannerStack: 'ideogram46',
    note: 'Close browsers on 8 GB Macs for clean local typography renders.',
  },
  {
    id: 'speech-image-16',
    name: 'Solo Speech & Image: macOS + Qwen3-TTS + Ideogram 4.6',
    shortName: 'macOS + Qwen3-TTS + Ideogram 4.6',
    components: ['macOS (5.5)', 'Qwen3-TTS (3.8)', 'Ideogram 4.6 compact (2.2)'],
    activeGb: 11.5,
    minMacGb: 16,
    recommendedRam: 16,
    plannerStack: 'qwentts,ideogram46',
    note: 'Fits under the 12 GB default wired limit on 16 GB Macs.',
  },
  {
    id: 'solo-ltx-16',
    name: 'Solo Video: macOS + LTX-2.5 576p (streamed, apps closed)',
    shortName: 'macOS + LTX-2.5 576p (streamed)',
    components: ['macOS (5.5)', 'LTX-2.5 576p streamed (7.9)'],
    activeGb: 13.4,
    minMacGb: 16,
    recommendedRam: 24,
    plannerStack: 'ltx576p',
    note: 'Tight solo on 16 GB (close browsers); zero swap from 24 GB.',
  },
  {
    id: 'solo-720p-24',
    name: 'Solo 720p Video: macOS + LTX-2.5 720p (5 s streamed)',
    shortName: 'macOS + LTX-2.5 720p (5 s)',
    components: ['macOS (5.5)', 'LTX-2.5 720p streamed (8.8)'],
    activeGb: 14.3,
    minMacGb: 24,
    recommendedRam: 24,
    plannerStack: 'ltx720p',
    note: '1280x704 video with sound cleanly inside 24 GB unified memory.',
  },
  {
    id: 'script-14b-32',
    name: 'Script Desk: macOS + Shell + Local 14B LLM (4-bit weights)',
    shortName: 'macOS + Shell + Local 14B LLM',
    components: ['macOS + Shell (9.0)', '14B LLM 4-bit (9.5)'],
    activeGb: 18.5,
    minMacGb: 24,
    recommendedRam: 32,
    plannerStack: 'desktop,llm14b',
    note: 'Tuned on 24 GB; zero swap on 32 GB+ alongside speech or stills.',
  },
  {
    id: 'draft-576p-32',
    name: 'Desktop Video: macOS + Shell + LTX-2.5 576p (resident)',
    shortName: 'macOS + Shell + LTX-2.5 576p',
    components: ['macOS + Shell (9.0)', 'LTX-2.5 576p resident (14.0)'],
    activeGb: 23.0,
    minMacGb: 32,
    recommendedRam: 32,
    plannerStack: 'desktop,ltx576p',
    note: 'Keep browser and chat open while rendering 576p clips zero-swap.',
  },
  {
    id: 'photo-design-36',
    name: 'Design Desk: macOS + Shell + Photoshop/LR + FLUX 3 Klein',
    shortName: 'Photoshop/LR + FLUX 3 Klein',
    components: ['macOS + Shell (9.0)', 'Photoshop/LR (7.0)', 'FLUX 3 Klein (11.5)'],
    activeGb: 27.5,
    minMacGb: 36,
    recommendedRam: 48,
    plannerStack: 'desktop,ps_lr,flux3',
    note: 'Fits 36 GB with tuned wired limit; zero swap from 48 GB.',
  },
  {
    id: 'solo-48',
    name: 'Solo Creator: Final Cut Pro 4K + LTX-2.5 720p',
    shortName: 'Final Cut Pro 4K + LTX-2.5 720p',
    components: ['macOS + Shell (9.0)', 'Final Cut Pro 4K (8.0)', 'LTX-2.5 720p (18.5)'],
    activeGb: 35.5,
    minMacGb: 48,
    recommendedRam: 48,
    plannerStack: 'desktop,fcp4k,ltx720p',
    note: 'Edit 4K ProRes cuts while rendering 720p B-roll with zero swap.',
  },
  {
    id: 'native-1080p-48',
    name: 'Native 1080p Suite: macOS + Shell + Phosphene Pro 1080p LTX',
    shortName: 'macOS + Shell + Native 1080p LTX',
    components: ['macOS + Shell (9.0)', 'Native 1080p LTX Pro (28.0)'],
    activeGb: 37.0,
    minMacGb: 48,
    recommendedRam: 64,
    plannerStack: 'desktop,ltx1080p',
    note: 'Fits 48 GB with tuned wired limit; zero swap at 64 GB+.',
  },
  {
    id: 'resolve-1080p-64',
    name: 'Dual-App Studio: DaVinci Resolve 4K + Native 1080p LTX',
    shortName: 'Resolve 4K + Native 1080p LTX',
    components: ['macOS + Shell (9.0)', 'Resolve 4K (10.0)', 'Native 1080p LTX Pro (28.0)'],
    activeGb: 47.0,
    minMacGb: 64,
    recommendedRam: 64,
    plannerStack: 'desktop,resolve4k,ltx1080p',
    note: 'Grade 4K timelines and render 1920x1088 clips simultaneously.',
  },
  {
    id: 'agent-64',
    name: 'AI Agent Desk: Local 32B Coding LLM + LTX-2.5 720p',
    shortName: 'Local 32B LLM + LTX-2.5 720p',
    components: ['macOS + Shell (9.0)', '32B LLM 4-bit (20.0)', 'LTX-2.5 720p (18.5)'],
    activeGb: 47.5,
    minMacGb: 64,
    recommendedRam: 64,
    plannerStack: 'desktop,llm32b,ltx720p',
    note: 'Claude Code / Cursor + local 32B server + Phosphene MCP warm at once.',
  },
  {
    id: 'commercial-triad-96',
    name: 'Commercial Triad: Resolve 4K + Local 32B LLM + Native 1080p LTX',
    shortName: 'Resolve 4K + 32B LLM + 1080p LTX',
    components: ['macOS + Shell (9.0)', 'Resolve 4K (10.0)', '32B LLM (20.0)', 'Native 1080p LTX (28.0)'],
    activeGb: 67.0,
    minMacGb: 96,
    recommendedRam: 96,
    plannerStack: 'desktop,resolve4k,llm32b,ltx1080p',
    note: 'First full NLE + coding LLM + Native 1080p AI video triad zero-swap.',
  },
  {
    id: 'agency-70b-128',
    name: 'Agency Studio: Resolve 4K + Local 70B LLM + Native 1080p LTX',
    shortName: 'Resolve 4K + 70B LLM + 1080p LTX',
    components: ['macOS + Shell (9.0)', 'Resolve 4K (10.0)', '70B LLM (42.0)', 'Native 1080p LTX (28.0)'],
    activeGb: 89.0,
    minMacGb: 128,
    recommendedRam: 128,
    plannerStack: 'desktop,resolve4k,llm70b,ltx1080p',
    note: 'Uncapped 128 GB studio with private 70B reasoning kept resident.',
  },
  {
    id: 'full-multimodal-128',
    name: 'All-In-One 128: Resolve 4K + 32B LLM + 1080p + FLUX 3 + Ideogram + ACE',
    shortName: 'Resolve 4K + 32B + 1080p + Image/Audio',
    components: [
      'macOS + Shell (9.0)',
      'Resolve 4K (10.0)',
      '32B LLM (20.0)',
      '1080p LTX (28.0)',
      'FLUX 3 + Ideogram + ACE (26.6)',
    ],
    activeGb: 93.6,
    minMacGb: 128,
    recommendedRam: 128,
    plannerStack: 'desktop,resolve4k,llm32b,ltx1080p,flux3,ideogram46,acemusic',
    note: 'Video, stills, typography, 48 kHz music, NLE, and 32B LLM all resident.',
  },
  {
    id: 'vfx-monster-256',
    name: 'VFX / Agency Monster: Resolve 8K + Blender/AE + 70B LLM + 1080p + 2.5K',
    shortName: 'Resolve 8K + Blender + 70B + 1080p + 2.5K',
    components: [
      'macOS + Shell (9.0)',
      'Resolve 8K/Fusion (22.0)',
      'Blender/AE (14.0)',
      '70B LLM (42.0)',
      '1080p LTX + 2.5K Upscale + FLUX 3 (63.5)',
    ],
    activeGb: 150.5,
    minMacGb: 192,
    recommendedRam: 256,
    plannerStack: 'desktop,resolve8k,blender_ae,llm70b,ltx1080p,upscale2k,flux3',
    note: 'Tuned fit on 192 GB; comfortable 58.8% load on 256 GB Ultra.',
  },
  {
    id: 'ultra-frontier-256',
    name: 'Ultra Frontier: Resolve 8K + Local 120B+ LLM + 1080p + 2.5K + Audio',
    shortName: 'Resolve 8K + 120B+ LLM + 1080p + 2.5K',
    components: [
      'macOS + Shell (9.0)',
      'Resolve 8K/Fusion (22.0)',
      '120B+ LLM (72.0)',
      '1080p LTX + 2.5K Upscale + FLUX 3 + Audio (72.9)',
    ],
    activeGb: 175.9,
    minMacGb: 256,
    recommendedRam: 256,
    plannerStack: 'desktop,resolve8k,llm120b,ltx1080p,upscale2k,flux3,acemusic,qwentts',
    note: 'Zero-swap frontier 120B+ reasoning plus full 8K VFX and MLX studio.',
  },
  {
    id: 'house-512',
    name: 'Production House: 8K VFX + Blender + 120B+ & 70B LLMs + Full MLX Suite',
    shortName: '8K VFX + 120B+ & 70B LLMs + Full MLX',
    components: [
      'macOS + Shell (9.0)',
      'Resolve 8K + Blender/AE (36.0)',
      '120B+ & 70B LLMs (114.0)',
      '1080p + 2.5K Upscale + Full Image/Audio (87.9)',
    ],
    activeGb: 246.9,
    minMacGb: 512,
    recommendedRam: 512,
    plannerStack: 'desktop,resolve8k,blender_ae,llm120b,llm70b,ltx1080p,upscale2k,flux3,ideogram46,ming02,acemusic,qwentts',
    note: 'Dual frontier local LLM servers plus complete 8K post and MLX studio.',
  },
];

// ---------- Safe OS execution helpers (no shell interpolation, zero network) ----------

function runFile(candidates, args) {
  for (const bin of candidates) {
    try {
      const out = execFileSync(bin, args, {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
        timeout: 2000,
      });
      if (typeof out === 'string' && out.trim().length > 0) {
        return out.trim();
      }
    } catch {
      // Try next candidate path.
    }
  }
  return null;
}

function roundToAppleRam(rawGb) {
  let best = STANDARD_RAM_GB[0];
  let bestDiff = Infinity;
  for (const stop of STANDARD_RAM_GB) {
    const diff = Math.abs(rawGb - stop);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = stop;
    }
  }
  if (bestDiff / best <= 0.15) return best;
  return Math.max(1, Math.round(rawGb));
}

function readFreeDiskGb() {
  const out = runFile(['/bin/df', 'df'], ['-k', '/']);
  if (!out) return null;
  const lines = out.split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) return null;
  // POSIX df -k /: Filesystem 1024-blocks Used Available Capacity ...
  const parts = lines[1].trim().split(/\s+/);
  if (parts.length < 4) return null;
  const availKb = Number.parseInt(parts[3], 10);
  if (!Number.isFinite(availKb) || availKb < 0) return null;
  return Math.round((availKb / 1048576) * 10) / 10;
}

function detectLocalHardware() {
  const platform = os.platform();
  const arch = os.arch();
  const rawRamGb = os.totalmem() / (1024 ** 3);
  const ramGb = roundToAppleRam(rawRamGb);
  const isMac = platform === 'darwin';
  const isAppleSilicon = isMac && arch === 'arm64';

  let brandString = null;
  let wiredLimitMb = null;
  let freeSsdGb = null;

  if (isMac) {
    brandString = runFile(['/usr/sbin/sysctl', 'sysctl'], ['-n', 'machdep.cpu.brand_string']);
    const wiredRaw = runFile(['/usr/sbin/sysctl', 'sysctl'], ['-n', 'iogpu.wired_limit_mb']);
    if (wiredRaw !== null) {
      const parsed = Number.parseInt(wiredRaw, 10);
      if (Number.isFinite(parsed) && parsed >= 0) wiredLimitMb = parsed;
    }
    freeSsdGb = readFreeDiskGb();
  } else {
    brandString = os.cpus()?.[0]?.model?.trim() || `${platform}/${arch}`;
  }

  return {
    platform,
    arch,
    isMac,
    isAppleSilicon,
    brandString: brandString || 'Unknown CPU',
    rawRamGb: Math.round(rawRamGb * 10) / 10,
    ramGb,
    wiredLimitMb,
    freeSsdGb,
  };
}

function normalizeChip(raw) {
  if (!raw || typeof raw !== 'string') return { canonical: null, display: 'Unknown', spec: null };
  const cleaned = raw
    .trim()
    .replace(/^apple\s+/i, '')
    .replace(/\s+/g, ' ');
  const m = /^m([1-9])(?:\s*(pro|max|ultra))?$/i.exec(cleaned);
  if (!m) {
    return { canonical: null, display: raw.trim(), spec: null };
  }
  const gen = m[1];
  const tierRaw = m[2] ? m[2].toLowerCase() : '';
  const tier = tierRaw ? ` ${tierRaw[0].toUpperCase()}${tierRaw.slice(1)}` : '';
  const canonical = `M${gen}${tier}`;
  return {
    canonical,
    display: `Apple ${canonical}`,
    spec: CHIPS[canonical] || null,
  };
}

function getRamMeta(ramGb) {
  if (RAM_TIER_META[ramGb]) return RAM_TIER_META[ramGb];
  const wiredDefaultGb = Math.round(ramGb * 0.75 * 10) / 10;
  const wiredTunedGb = ramGb >= 36 ? Math.round(ramGb * 0.85) : Math.round(ramGb * 0.82);
  const wiredTunedMb = wiredTunedGb * 1024;
  // Inherit summary from nearest lower standard stop.
  let nearest = STANDARD_RAM_GB[0];
  for (const stop of STANDARD_RAM_GB) {
    if (stop <= ramGb) nearest = stop;
  }
  const base = RAM_TIER_META[nearest];
  return {
    wiredDefaultGb,
    wiredTunedGb,
    wiredTunedMb,
    recommendSysctl: ramGb >= 36,
    tierLabel: `${ramGb} GB Unified Memory`,
    milestone: base.milestone,
    summary: base.summary,
  };
}

function fmtDuration(sec) {
  if (!Number.isFinite(sec) || sec <= 0) return 'n/a';
  const s = Math.round(sec);
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return rem === 0 ? `${m}m` : `${m}m ${String(rem).padStart(2, '0')}s`;
}

function fmtGb(gb) {
  return Number.isInteger(gb) ? `${gb} GB` : `${gb.toFixed(1)} GB`;
}

function buildPlannerUrl(ramGb, stackCsv) {
  if (stackCsv) {
    return `${PLANNER_BASE}?ram=${ramGb}&stack=${encodeURIComponent(stackCsv)}`;
  }
  return `${PLANNER_BASE}?ram=${ramGb}`;
}

// ---------- Profile Builder ----------

function buildProfile(opts) {
  const local = detectLocalHardware();
  const isSimulated = Boolean(opts.chip || opts.ram);

  let chipInfo;
  if (opts.chip) {
    chipInfo = normalizeChip(opts.chip);
  } else if (local.isAppleSilicon) {
    chipInfo = normalizeChip(local.brandString);
  } else {
    chipInfo = { canonical: null, display: local.brandString, spec: null };
  }

  let ramGb;
  let ramNote = null;
  if (opts.ram) {
    ramGb = opts.ram;
  } else if (opts.chip && chipInfo.spec) {
    if (local.isAppleSilicon && chipInfo.spec.ramOptions.includes(local.ramGb)) {
      ramGb = local.ramGb;
    } else {
      ramGb = chipInfo.spec.defaultRam;
      ramNote = `Default config for ${chipInfo.canonical} (pass --ram <GB> to test other sizes)`;
    }
  } else {
    ramGb = local.ramGb;
  }

  if (chipInfo.spec && !chipInfo.spec.ramOptions.includes(ramGb)) {
    ramNote = `Note: Apple ships ${chipInfo.canonical} in ${chipInfo.spec.ramOptions.join('/')} GB (simulating ${ramGb} GB)`;
  }

  const ramMeta = getRamMeta(ramGb);
  const detectedWiredMb = !isSimulated ? local.wiredLimitMb : null;
  const customWiredGb =
    detectedWiredMb && detectedWiredMb > 0
      ? Math.round((detectedWiredMb / 1024) * 10) / 10
      : null;
  const effectiveWiredGb = customWiredGb || ramMeta.wiredDefaultGb;
  const alreadyTuned = Boolean(detectedWiredMb && detectedWiredMb >= ramMeta.wiredTunedMb);

  const freeSsdGb = !isSimulated ? local.freeSsdGb : null;
  const ssdLow = freeSsdGb !== null && freeSsdGb < 60;

  // Evaluate local MLX engines.
  const engines = MLX_ENGINES.map((e) => {
    const fits = ramGb >= e.minGb;
    const mode = !fits ? 'needs-more-ram' : ramGb >= e.fullGb ? 'full' : 'compact';
    return {
      id: e.id,
      name: e.name,
      modality: e.modality,
      fits,
      mode,
      minRamGb: e.minGb,
      fullRamGb: e.fullGb,
      diskGb: e.diskGb,
      license: e.license,
      pro: e.pro,
      detail: fits ? e.describe(ramGb) : `Requires ${e.minGb} GB+ unified memory`,
    };
  });

  // Evaluate concurrent multimodal studio stacks.
  const stacks = STUDIO_STACKS.map((s) => {
    const pctOfRam = Math.round((s.activeGb / ramGb) * 1000) / 10;
    const headroomDefaultGb = Math.round((ramMeta.wiredDefaultGb - s.activeGb) * 10) / 10;
    const tunedCeiling = Math.max(ramMeta.wiredTunedGb, customWiredGb || 0);
    const headroomTunedGb = Math.round((tunedCeiling - s.activeGb) * 10) / 10;

    let status;
    if (ramGb >= s.minMacGb && s.activeGb <= Math.max(ramMeta.wiredDefaultGb, customWiredGb || 0)) {
      status = 'zero-swap';
    } else if (ramGb >= s.minMacGb && s.activeGb <= tunedCeiling) {
      status = 'tuned-wired';
    } else if (ramGb >= s.minMacGb && s.id === 'solo-ltx-16' && ramGb === 16) {
      status = 'tight-solo';
    } else {
      status = 'swaps';
    }

    return {
      id: s.id,
      name: s.name,
      shortName: s.shortName,
      components: s.components,
      activeGb: s.activeGb,
      pctOfRam,
      minMacGb: s.minMacGb,
      recommendedRamGb: s.recommendedRam,
      status,
      headroomDefaultGb,
      headroomTunedGb,
      note: s.note,
      plannerUrl: buildPlannerUrl(ramGb, s.plannerStack),
    };
  });

  // Select the most relevant 6 stacks centered around this Mac's RAM tier for CLI & Markdown display.
  const fittingStacks = stacks.filter((s) => s.status !== 'swaps');
  const nextStacks = stacks.filter((s) => s.status === 'swaps').slice(0, 2);
  const displayStacks = [...fittingStacks.slice(-5), ...nextStacks];

  // Benchmarks for the chip (exact p50 wall-clock seconds, zero counts).
  let benchmarks = null;
  if (chipInfo.spec) {
    const sp = chipInfo.spec;
    const primary576Sec = sp.ltx5s576p ?? sp.ltx5s576pBal;
    const primary576Label = sp.ltx5s576p ? '576p Standard' : '576p Balanced';
    benchmarks = {
      referenceChip: 'M4 Max',
      relativeSpeedVsM4Max: sp.speedX,
      bandwidthProfile: sp.bandwidth,
      ltx5s576pLabel: primary576Label,
      ltx5s576pSec: primary576Sec,
      ltx5s576pText: primary576Sec ? fmtDuration(primary576Sec) : null,
      ltx5s480pSec: sp.ltx5s480p,
      ltx5s480pText: sp.ltx5s480p ? fmtDuration(sp.ltx5s480p) : null,
      ltx5s720pSec: sp.ltx5s720p,
      ltx5s720pText: sp.ltx5s720p ? fmtDuration(sp.ltx5s720p) : null,
      yue2SongSec: sp.songSec,
      yue2SongText: sp.songSec ? fmtDuration(sp.songSec) : null,
    };
  }

  return {
    tool: 'phosphene-fit',
    version: VERSION,
    mode: isSimulated ? 'simulated' : 'detected',
    offline: true,
    telemetry: false,
    host: {
      platform: local.platform,
      arch: local.arch,
      isAppleSilicon: local.isAppleSilicon,
    },
    hardware: {
      chip: chipInfo.canonical || chipInfo.display,
      chipDisplay: chipInfo.display,
      family: chipInfo.spec?.family || null,
      ramOptionsGb: chipInfo.spec?.ramOptions || null,
      ramGb,
      ramNote,
      tierLabel: ramMeta.tierLabel,
      tierMilestone: ramMeta.milestone,
      tierSummary: ramMeta.summary,
      wiredLimit: {
        detectedMb: detectedWiredMb,
        isCustom: Boolean(customWiredGb),
        effectiveGb: effectiveWiredGb,
        defaultGb: ramMeta.wiredDefaultGb,
        defaultPct: 75,
        safeTunedGb: ramMeta.wiredTunedGb,
        safeTunedMb: ramMeta.wiredTunedMb,
        recommendSysctl: ramMeta.recommendSysctl && !alreadyTuned,
        alreadyTuned,
        sysctlCommand: ramMeta.recommendSysctl
          ? `sudo sysctl iogpu.wired_limit_mb=${ramMeta.wiredTunedMb}`
          : null,
      },
      ssd: {
        freeGb: freeSsdGb,
        lowSpace: ssdLow,
        externalSsdTip: ssdLow
          ? 'Under 60 GB free: store model weights on an external Thunderbolt SSD.'
          : null,
      },
    },
    benchmarks,
    engines,
    stacks,
    displayStacks,
    links: {
      memoryPlanner: buildPlannerUrl(ramGb),
      compare: 'https://phosphene.video/compare/',
      benchmarks: 'https://phosphene.video/benchmarks/',
      download: 'https://phosphene.video/download/',
      homebrew: 'brew install --cask mrbizarro-phosphene',
      repo: 'https://github.com/mrbizarro/phosphene-fit',
    },
  };
}

// ---------- ANSI Colors (cyan, magenta, green, white/bold, gray, red) ----------

function makeStyle(enabled) {
  const wrap = (code) => (s) => (enabled ? `\x1b[${code}m${s}\x1b[0m` : String(s));
  return {
    bold: wrap('1'),
    dim: wrap('2'),
    cyan: wrap('36'),
    bCyan: wrap('96'),
    magenta: wrap('35'),
    bMagenta: wrap('95'),
    green: wrap('32'),
    bGreen: wrap('92'),
    red: wrap('31'),
    white: wrap('97'),
    gray: wrap('90'),
  };
}

function padRight(str, len) {
  const s = String(str);
  return s.length >= len ? s : s + ' '.repeat(len - s.length);
}

function padLeft(str, len) {
  const s = String(str);
  return s.length >= len ? s : ' '.repeat(len - s.length) + s;
}

function makeBar(ratio, width, fillColor, emptyColor) {
  const clamped = Math.max(0, Math.min(1, ratio));
  const filled = Math.round(clamped * width);
  const empty = Math.max(0, width - filled);
  return fillColor('#'.repeat(filled).replace(/#/g, '█')) + emptyColor('░'.repeat(empty));
}

// ---------- Terminal Renderer ----------

function renderTerminal(profile, useColor) {
  const c = makeStyle(useColor);
  const lines = [];
  const hw = profile.hardware;
  const wl = hw.wiredLimit;
  const W = 78;
  const hr = c.gray('─'.repeat(W));

  // Header box
  const modeTag =
    profile.mode === 'simulated'
      ? c.bMagenta('SIMULATED')
      : profile.host.isAppleSilicon
        ? c.bGreen('APPLE SILICON')
        : c.bMagenta('NON-APPLE-SILICON');

  lines.push('');
  lines.push(c.cyan(`╭${'─'.repeat(W)}╮`));
  const titleLeft = `  PHOSPHENE FIT v${profile.version}  |  Apple Silicon Multimodal AI Memory Profiler`;
  lines.push(
    c.cyan('│') +
      c.bold(c.white(padRight(titleLeft, W))) +
      c.cyan('│'),
  );
  const subPlain = '  100% offline · zero telemetry · MIT · github.com/mrbizarro/phosphene-fit';
  lines.push(
    c.cyan('│') +
      c.gray(padRight(subPlain, W)) +
      c.cyan('│'),
  );
  lines.push(c.cyan(`╰${'─'.repeat(W)}╯`));

  // Non-Apple Silicon notice if local mode on Intel/Linux/Windows
  if (profile.mode === 'detected' && !profile.host.isAppleSilicon) {
    lines.push('');
    lines.push(
      `  ${c.bMagenta('NOTE')}  Detected ${c.bold(profile.host.platform)}/${c.bold(profile.host.arch)} (${hw.chipDisplay}).`,
    );
    lines.push(
      `        Phosphene runs natively on Apple Silicon (M1-M6 macOS). Simulate any Mac:`,
    );
    lines.push(
      `        ${c.cyan('npx github:mrbizarro/phosphene-fit --chip "M5 Max" --ram 128')}`,
    );
  }

  // Section 1: Hardware & Unified Memory
  lines.push('');
  lines.push(`${c.bCyan('01 / HARDWARE & UNIFIED MEMORY')}  ${c.gray('[')}${modeTag}${c.gray(']')}`);
  lines.push(hr);

  lines.push(`  ${c.gray(padRight('Chip', 18))}${c.bold(c.white(hw.chipDisplay))}${profile.benchmarks ? c.gray(`  (${profile.benchmarks.bandwidthProfile})`) : ''}`);
  lines.push(`  ${c.gray(padRight('Unified Memory', 18))}${c.bold(c.bCyan(`${hw.ramGb} GB`))}  ${c.gray('|')}  ${c.white(hw.tierLabel)}`);
  if (hw.ramNote) {
    lines.push(`  ${c.gray(padRight('', 18))}${c.magenta(hw.ramNote)}`);
  }

  // Wired GPU ceiling readout
  let wiredStr;
  if (wl.isCustom) {
    wiredStr = `${c.bGreen(fmtGb(wl.effectiveGb))} ${c.gray(`(custom sysctl: ${wl.detectedMb} MB)`)}`;
  } else {
    wiredStr = `${c.white(fmtGb(wl.defaultGb))} ${c.gray(`(macOS default ~${wl.defaultPct}% of ${hw.ramGb} GB)`)}`;
  }
  lines.push(`  ${c.gray(padRight('GPU Wired Limit', 18))}${wiredStr}`);

  // Visual bar of unified memory allocation ceiling
  const wiredBar = makeBar(wl.effectiveGb / hw.ramGb, 28, c.cyan, c.gray);
  lines.push(
    `  ${c.gray(padRight('Pool Split', 18))}${wiredBar}  ${c.cyan(fmtGb(wl.effectiveGb))} GPU / ${c.gray(fmtGb(Math.round((hw.ramGb - wl.effectiveGb) * 10) / 10))} macOS`,
  );

  if (wl.sysctlCommand) {
    if (wl.alreadyTuned) {
      lines.push(
        `  ${c.gray(padRight('Wired Tuning', 18))}${c.bGreen('Already tuned')} ${c.gray(`(safe session ceiling: ${fmtGb(wl.safeTunedGb)} / ${wl.safeTunedMb} MB)`)}`,
      );
    } else {
      lines.push(
        `  ${c.gray(padRight('Safe Tuned Cap', 18))}${c.bMagenta(fmtGb(wl.safeTunedGb))} ${c.gray(`(resets on reboot):`)} ${c.cyan(wl.sysctlCommand)}`,
      );
    }
  }

  // SSD status
  if (hw.ssd.freeGb !== null) {
    const ssdColor = hw.ssd.lowSpace ? c.bMagenta : c.bGreen;
    lines.push(
      `  ${c.gray(padRight('Internal SSD', 18))}${ssdColor(`${hw.ssd.freeGb} GB free`)}${hw.ssd.lowSpace ? c.gray('  (< 60 GB)') : c.gray('  (ready for local weights)')}`,
    );
    if (hw.ssd.externalSsdTip) {
      lines.push(`  ${c.gray(padRight('SSD Tip', 18))}${c.magenta(hw.ssd.externalSsdTip)}`);
    }
  } else {
    lines.push(
      `  ${c.gray(padRight('Storage Plan', 18))}${c.gray('Plan ~30-80 GB SSD for local weights (or external Thunderbolt SSD)')}`,
    );
  }

  lines.push(`  ${c.gray(padRight('Tier Milestone', 18))}${c.white(hw.tierMilestone)}`);

  // Section 2: Measured Apple MLX Speed
  if (profile.benchmarks) {
    const bm = profile.benchmarks;
    lines.push('');
    lines.push(`${c.bCyan('02 / MEASURED APPLE MLX SPEED')}  ${c.gray('(p50 wall-clock, model load included)')}`);
    lines.push(hr);

    const maxSpeedScale = 4.51; // M5 Ultra reference ceiling for bar scaling
    const speedBar = makeBar(bm.relativeSpeedVsM4Max / maxSpeedScale, 24, c.magenta, c.gray);
    const speedLabel = `${bm.relativeSpeedVsM4Max.toFixed(2)}x vs M4 Max`;
    lines.push(
      `  ${c.gray(padRight('Relative Speed', 18))}${speedBar}  ${c.bold(c.bMagenta(speedLabel))} ${c.gray('(M4 Max = 1.00x)')}`,
    );

    const parts = [];
    if (bm.ltx5s576pText) parts.push(`${c.gray(bm.ltx5s576pLabel + ':')} ${c.bold(c.white(bm.ltx5s576pText))}`);
    if (bm.ltx5s480pText) parts.push(`${c.gray('480p Balanced:')} ${c.white(bm.ltx5s480pText)}`);
    if (bm.ltx5s720pText && hw.ramGb >= 24) {
      parts.push(`${c.gray('720p Standard:')} ${c.white(bm.ltx5s720pText)}`);
    }
    lines.push(`  ${c.gray(padRight('LTX-2.5 5s Video', 18))}${parts.join(c.gray('  |  '))}`);

    if (bm.yue2SongText && hw.ramGb >= 16) {
      lines.push(
        `  ${c.gray(padRight('YuE2 Full Song', 18))}${c.white(bm.yue2SongText)}  ${c.gray('(Music Studio offline song median)')}`,
      );
    }
  }

  // Section 3: Local Apple MLX Engines That Fit
  const fitCount = profile.engines.filter((e) => e.fits).length;
  lines.push('');
  lines.push(
    `${c.bCyan('03 / LOCAL APPLE MLX ENGINES')}  ${c.gray(`(${fitCount}/${profile.engines.length} fit on ${hw.ramGb} GB)`)}`,
  );
  lines.push(hr);

  for (const e of profile.engines) {
    const icon =
      e.mode === 'full'
        ? c.bGreen('●')
        : e.mode === 'compact'
          ? c.cyan('◐')
          : c.gray('○');
    const nameStr = e.fits ? c.bold(c.white(padRight(e.name, 23))) : c.gray(padRight(e.name, 23));
    const tagStr = e.pro
      ? c.magenta(padRight('Pro', 6))
      : c.green(padRight('MIT', 6));
    const detailColor = e.mode === 'full' ? c.white : e.mode === 'compact' ? c.cyan : c.gray;
    lines.push(`  ${icon} ${nameStr} ${tagStr} ${detailColor(e.detail)}`);
  }

  // Section 4: Concurrent Multimodal Studio Stacks (Zero-Swap Co-Residency)
  lines.push('');
  lines.push(`${c.bCyan('04 / CONCURRENT MULTIMODAL STUDIO STACKS')}  ${c.gray('(NLE + Local LLM + MLX)')}`);
  lines.push(hr);

  for (const s of profile.displayStacks) {
    let badge;
    let barColor;
    if (s.status === 'zero-swap') {
      badge = c.bGreen(padRight('ZERO SWAP', 11));
      barColor = c.green;
    } else if (s.status === 'tuned-wired') {
      badge = c.bMagenta(padRight('TUNE WIRED', 11));
      barColor = c.magenta;
    } else if (s.status === 'tight-solo') {
      badge = c.cyan(padRight('SOLO TIGHT', 11));
      barColor = c.cyan;
    } else {
      badge = c.red(padRight(`NEEDS ${s.recommendedRamGb}G`, 11));
      barColor = c.red;
    }

    const bar = makeBar(Math.min(1, s.activeGb / hw.ramGb), 12, barColor, c.gray);
    const gbLabel = padLeft(`${s.activeGb.toFixed(1)} GB`, 8);
    const pctLabel = padLeft(`${Math.round(s.pctOfRam)}%`, 4);
    const title = s.status === 'swaps' ? c.gray(s.shortName) : c.white(s.shortName);
    lines.push(`  ${badge} ${bar} ${c.bold(gbLabel)} ${c.gray(`(${pctLabel})`)}  ${title}`);
  }

  lines.push('');
  lines.push(
    `  ${c.gray('Legend:')} ${c.bGreen('ZERO SWAP')} ${c.gray('<= 75% wired |')} ${c.bMagenta('TUNE WIRED')} ${c.gray('fits sysctl cap |')} ${c.red('NEEDS XG')} ${c.gray('swaps')}`,
  );

  // Section 5: Deep Links & Next Steps
  lines.push('');
  lines.push(`${c.bCyan('05 / INTERACTIVE PLANNER, BENCHMARKS & FREE MAC APP')}`);
  lines.push(hr);
  lines.push(`  ${c.gray(padRight('Memory Planner', 20))}${c.cyan(profile.links.memoryPlanner)}`);
  lines.push(`  ${c.gray(padRight('Chip & 5090 Compare', 20))}${c.cyan(profile.links.compare)}`);
  lines.push(`  ${c.gray(padRight('Full Benchmarks', 20))}${c.cyan(profile.links.benchmarks)} ${c.gray('(CC-BY-4.0)')}`);
  lines.push(`  ${c.gray(padRight('Free Mac App (MIT)', 20))}${c.cyan(profile.links.download)}`);
  lines.push(`  ${c.gray(padRight('Homebrew Cask', 20))}${c.white(profile.links.homebrew)}`);

  if (profile.mode === 'detected') {
    lines.push('');
    lines.push(
      `  ${c.gray('Simulate any Mac before buying:')} ${c.cyan('npx github:mrbizarro/phosphene-fit --chip "M5 Max" --ram 128')}`,
    );
  }
  lines.push('');

  return lines.join('\n');
}

// ---------- Markdown Renderer (copy-pasteable for Reddit / HN / MacRumors) ----------

function renderMarkdown(profile) {
  const hw = profile.hardware;
  const wl = hw.wiredLimit;
  const bm = profile.benchmarks;
  const lines = [];

  lines.push(`### Apple Silicon AI & Studio Fit: ${hw.chipDisplay} (${hw.ramGb} GB Unified Memory)`);
  lines.push('');
  lines.push('| Spec | Value |');
  lines.push('|---|---|');
  lines.push(`| Chip | ${hw.chipDisplay}${bm ? ` (${bm.bandwidthProfile})` : ''} |`);
  lines.push(`| Unified Memory | ${hw.ramGb} GB (${hw.tierLabel}) |`);
  lines.push(
    `| macOS GPU Wired Limit | ${wl.isCustom ? `${fmtGb(wl.effectiveGb)} custom (${wl.detectedMb} MB)` : `${fmtGb(wl.defaultGb)} default (~75%)`}${wl.sysctlCommand ? ` / Safe tuned: ${fmtGb(wl.safeTunedGb)} (\`${wl.sysctlCommand}\`)` : ''} |`,
  );
  if (hw.ssd.freeGb !== null) {
    lines.push(`| Internal SSD Free | ${hw.ssd.freeGb} GB${hw.ssd.lowSpace ? ' (under 60 GB; external Thunderbolt SSD supported)' : ''} |`);
  }
  if (bm) {
    lines.push(`| Relative MLX Speed | **${bm.relativeSpeedVsM4Max.toFixed(2)}x** vs M4 Max (1.00x) |`);
    if (bm.ltx5s576pText) {
      lines.push(`| LTX-2.5 5s Video (${bm.ltx5s576pLabel}) | **${bm.ltx5s576pText}** p50 median |`);
    }
    if (bm.ltx5s480pText) {
      lines.push(`| LTX-2.5 5s Video (480p Balanced) | ${bm.ltx5s480pText} p50 median |`);
    }
    if (bm.ltx5s720pText && hw.ramGb >= 24) {
      lines.push(`| LTX-2.5 5s Video (720p Standard) | ${bm.ltx5s720pText} p50 median |`);
    }
    if (bm.yue2SongText && hw.ramGb >= 16) {
      lines.push(`| YuE2 Song (Music Studio) | ${bm.yue2SongText} p50 median |`);
    }
  }
  lines.push('');

  lines.push('#### Local Apple MLX Engines That Fit');
  lines.push('');
  lines.push('| Engine | Modality | License | Status on ' + hw.ramGb + ' GB |');
  lines.push('|---|---|---|---|');
  for (const e of profile.engines) {
    const status = e.mode === 'full' ? 'Fits' : e.mode === 'compact' ? 'Compact' : `Needs ${e.minRamGb} GB+`;
    lines.push(`| ${e.name} | ${e.modality} | ${e.license} | ${status}: ${e.detail} |`);
  }
  lines.push('');

  lines.push('#### Concurrent Multimodal Studio Stacks (NLE + Local LLM + MLX)');
  lines.push('');
  lines.push('| Studio Stack | Active RAM | % of ' + hw.ramGb + ' GB | Fit Status |');
  lines.push('|---|---|---|---|');
  for (const s of profile.displayStacks) {
    const label =
      s.status === 'zero-swap'
        ? 'Zero Swap'
        : s.status === 'tuned-wired'
          ? 'Fits with tuned wired limit'
          : s.status === 'tight-solo'
            ? 'Tight solo (close browsers)'
            : `Swaps (needs ${s.recommendedRamGb} GB+)`;
    lines.push(`| ${s.shortName} | ${s.activeGb.toFixed(1)} GB | ${s.pctOfRam.toFixed(1)}% | ${label} |`);
  }
  lines.push('');
  lines.push(
    `Generated offline with \`npx github:mrbizarro/phosphene-fit\` | [Interactive Planner (${hw.ramGb} GB)](${profile.links.memoryPlanner}) | [Chip & RTX 5090 Compare](${profile.links.compare}) | [CC-BY-4.0 Benchmarks](${profile.links.benchmarks}) | [Phosphene Mac App (MIT)](${profile.links.download})`,
  );
  lines.push('');

  return lines.join('\n');
}

// ---------- Help & Chip List ----------

function renderHelp() {
  return `phosphene-fit v${VERSION}
Zero-telemetry, 100% offline Apple Silicon multimodal AI & studio memory profiler.

USAGE
  npx github:mrbizarro/phosphene-fit [options]
  phosphene-fit [options]

OPTIONS
  --chip <name>    Simulate an Apple Silicon chip (e.g. "M5 Max", "M3 Ultra", "M4")
  --ram <gb>       Simulate unified memory in GB (e.g. 16, 48, 64, 96, 128, 256, 512)
  --json           Output machine-readable JSON (for scripts, Claude Code, Cursor, MCP)
  --markdown       Output copy-pasteable Markdown tables (for Reddit, HN, forums)
  --list-chips     List all 20 benchmarked Apple Silicon chips and speed ratios
  --no-color       Disable ANSI colors (also respects NO_COLOR=1)
  -v, --version    Show version number
  -h, --help       Show this help message

EXAMPLES
  phosphene-fit
  phosphene-fit --chip "M5 Max" --ram 128
  phosphene-fit --chip "M3 Ultra" --ram 96 --markdown
  phosphene-fit --chip "M4" --ram 16 --json

LINKS
  Memory Planner:  https://phosphene.video/memory-planner/
  Chip Showdown:   https://phosphene.video/compare/
  Benchmarks:      https://phosphene.video/benchmarks/
  Free Mac App:    https://phosphene.video/download/ (brew install --cask mrbizarro-phosphene)
`;
}

function renderChipList(useColor) {
  const c = makeStyle(useColor);
  const lines = [];
  lines.push('');
  lines.push(c.bold(c.bCyan('Benchmarked Apple Silicon Chips (M1 through M6)')));
  lines.push(c.gray('Relative MLX speed vs M4 Max = 1.00x (p50 wall-clock medians, model load included)'));
  lines.push('');
  lines.push(
    `  ${c.gray(padRight('Chip', 12))} ${c.gray(padLeft('vs M4 Max', 10))}  ${c.gray(padLeft('5s 576p', 9))}  ${c.gray(padLeft('5s 480p', 9))}  ${c.gray('Shipping RAM (GB)')}`,
  );
  lines.push('  ' + c.gray('─'.repeat(66)));

  for (const [name, sp] of Object.entries(CHIPS)) {
    const speedStr = `${sp.speedX.toFixed(2)}x`;
    const t576 = sp.ltx5s576p ? fmtDuration(sp.ltx5s576p) : sp.ltx5s576pBal ? `${fmtDuration(sp.ltx5s576pBal)}*` : 'n/a';
    const t480 = sp.ltx5s480p ? fmtDuration(sp.ltx5s480p) : 'n/a';
    lines.push(
      `  ${c.bold(c.white(padRight(name, 12)))} ${c.bMagenta(padLeft(speedStr, 10))}  ${c.cyan(padLeft(t576, 9))}  ${c.white(padLeft(t480, 9))}  ${c.gray(sp.ramOptions.join(', '))}`,
    );
  }
  lines.push('');
  lines.push(c.gray('  * 576p Balanced median where 576p Standard was not separately sampled.'));
  lines.push(c.gray('  Full dataset (CC-BY-4.0): https://phosphene.video/benchmarks/'));
  lines.push('');
  return lines.join('\n');
}

// ---------- CLI Argument Parser ----------

function parseArgs(argv) {
  const opts = {
    chip: null,
    ram: null,
    json: false,
    markdown: false,
    listChips: false,
    noColor: false,
    help: false,
    version: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '-h' || arg === '--help') {
      opts.help = true;
    } else if (arg === '-v' || arg === '--version') {
      opts.version = true;
    } else if (arg === '--json') {
      opts.json = true;
    } else if (arg === '--markdown' || arg === '--md') {
      opts.markdown = true;
    } else if (arg === '--list-chips') {
      opts.listChips = true;
    } else if (arg === '--no-color') {
      opts.noColor = true;
    } else if (arg === '--chip' || arg.startsWith('--chip=')) {
      const val = arg === '--chip' ? argv[++i] : arg.slice('--chip='.length);
      if (!val || val.startsWith('-')) {
        throw new Error('Missing value for --chip (example: --chip "M5 Max")');
      }
      opts.chip = val;
    } else if (arg === '--ram' || arg.startsWith('--ram=')) {
      const raw = arg === '--ram' ? argv[++i] : arg.slice('--ram='.length);
      if (!raw || raw.startsWith('-')) {
        throw new Error('Missing value for --ram (example: --ram 128)');
      }
      const cleaned = raw.trim().replace(/gb$/i, '').trim();
      const parsed = Number.parseInt(cleaned, 10);
      if (!Number.isFinite(parsed) || parsed < 4 || parsed > 2048) {
        throw new Error(`Invalid --ram value "${raw}". Use a number in GB between 8 and 512 (e.g. --ram 128).`);
      }
      opts.ram = parsed;
    } else {
      throw new Error(`Unknown option "${arg}". Run with --help for usage.`);
    }
  }

  return opts;
}

function shouldUseColor(opts) {
  if (opts.noColor || opts.json || opts.markdown) return false;
  if (process.env.NO_COLOR !== undefined && process.env.NO_COLOR !== '') return false;
  if (process.env.FORCE_COLOR === '0') return false;
  if (process.env.FORCE_COLOR !== undefined && process.env.FORCE_COLOR !== '') return true;
  return Boolean(process.stdout.isTTY);
}

// ---------- Main ----------

function main() {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (err) {
    process.stderr.write(`Error: ${err.message}\n`);
    process.exit(2);
  }

  if (opts.help) {
    process.stdout.write(renderHelp());
    process.exit(0);
  }

  if (opts.version) {
    process.stdout.write(`${VERSION}\n`);
    process.exit(0);
  }

  const useColor = shouldUseColor(opts);

  if (opts.listChips) {
    process.stdout.write(renderChipList(useColor));
    process.exit(0);
  }

  const profile = buildProfile(opts);

  if (opts.json) {
    process.stdout.write(JSON.stringify(profile, null, 2) + '\n');
    process.exit(0);
  }

  if (opts.markdown) {
    process.stdout.write(renderMarkdown(profile));
    process.exit(0);
  }

  process.stdout.write(renderTerminal(profile, useColor));
  process.exit(0);
}

main();
