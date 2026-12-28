import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const BIN = path.resolve(import.meta.dirname, '..', 'bin', 'phosphene-fit.mjs');
const ROOT = path.resolve(import.meta.dirname, '..');

function runCli(args = [], env = {}) {
  return execFileSync(process.execPath, [BIN, ...args], {
    encoding: 'utf8',
    env: { ...process.env, ...env },
  });
}

test('auto-detects local Mac with exit code 0', () => {
  const out = runCli([], { FORCE_COLOR: '1' });
  assert.match(out, /PHOSPHENE FIT v1\.0\.0/);
  assert.match(out, /01 \/ HARDWARE & UNIFIED MEMORY/);
  assert.match(out, /03 \/ LOCAL APPLE MLX ENGINES/);
  assert.match(out, /04 \/ CONCURRENT MULTIMODAL STUDIO STACKS/);
  assert.match(out, /https:\/\/phosphene\.video\/memory-planner\/\?ram=/);
  // Only cyan, magenta, green, red, white, gray ANSI codes
  assert.doesNotMatch(out, /\x1b\[(33|93|43|103)m/);
});

test('simulates M5 Max 128 GB with exact benchmark and sysctl values', () => {
  const out = runCli(['--chip', 'M5 Max', '--ram', '128', '--no-color']);
  assert.match(out, /Apple M5 Max/);
  assert.match(out, /128 GB/);
  assert.match(out, /2\.54x vs M4 Max/);
  assert.match(out, /1m 20s/);
  assert.match(out, /sudo sysctl iogpu\.wired_limit_mb=112640/);
  assert.match(out, /https:\/\/phosphene\.video\/memory-planner\/\?ram=128/);
});

test('simulates M3 Ultra 96 GB in clean Markdown format', () => {
  const out = runCli(['--chip', 'M3 Ultra', '--ram', '96', '--markdown']);
  assert.match(out, /### Apple Silicon AI & Studio Fit: Apple M3 Ultra \(96 GB Unified Memory\)/);
  assert.match(out, /\*\*1\.75x\*\* vs M4 Max/);
  assert.match(out, /\*\*1m 45s\*\*/);
  assert.match(out, /sudo sysctl iogpu\.wired_limit_mb=83968/);
  assert.doesNotMatch(out, /\x1b\[/);
});

test('simulates M4 16 GB in strict valid JSON format', () => {
  const out = runCli(['--chip', 'M4', '--ram', '16', '--json']);
  const data = JSON.parse(out);
  assert.equal(data.tool, 'phosphene-fit');
  assert.equal(data.mode, 'simulated');
  assert.equal(data.offline, true);
  assert.equal(data.telemetry, false);
  assert.equal(data.hardware.chip, 'M4');
  assert.equal(data.hardware.ramGb, 16);
  assert.equal(data.hardware.wiredLimit.defaultGb, 12);
  assert.equal(data.benchmarks.relativeSpeedVsM4Max, 0.26);
  assert.equal(data.benchmarks.ltx5s576pSec, 990);
  assert.equal(data.benchmarks.ltx5s480pSec, 470);
  assert.equal(data.links.memoryPlanner, 'https://phosphene.video/memory-planner/?ram=16');
});

test('supports --help, --version, --list-chips, and NO_COLOR', () => {
  assert.match(runCli(['--version']).trim(), /^1\.0\.0$/);
  assert.match(runCli(['--help']), /USAGE/);
  const list = runCli(['--list-chips'], { NO_COLOR: '1' });
  assert.match(list, /M5 Ultra/);
  assert.match(list, /4\.51x/);
  assert.doesNotMatch(list, /\x1b\[/);
});

test('repository files stay offline, zero-dependency, and clean', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  assert.equal(pkg.dependencies, undefined);
  assert.equal(pkg.devDependencies, undefined);

  const src = fs.readFileSync(BIN, 'utf8');
  assert.doesNotMatch(src, /from\s+['"]node:(http|https|net|tls|dns|dgram)['"]/);
  assert.doesNotMatch(src, /\bfetch\s*\(/);

  for (const rel of ['package.json', 'README.md', 'LICENSE', 'bin/phosphene-fit.mjs']) {
    const content = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.doesNotMatch(content, /[\u2014\u2013]/, `${rel} contains em-dash or en-dash`);
    assert.doesNotMatch(content, /\x1b\[(33|93|43|103)m/, `${rel} contains disallowed ANSI code`);
  }
});
