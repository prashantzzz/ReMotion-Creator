#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const input = process.argv[2] ?? "out/launch-vertical.mp4";

if (!fs.existsSync(input)) {
  console.error(`audio-check: file not found: ${input}`);
  console.error("Usage: node scripts/audio-check.mjs [rendered-video.mp4]");
  process.exit(1);
}

const result = spawnSync(
  "ffmpeg",
  [
    "-hide_banner",
    "-i",
    input,
    "-af",
    "ebur128=peak=true",
    "-f",
    "null",
    "-",
  ],
  { encoding: "utf8", maxBuffer: 32 * 1024 * 1024 },
);

if (result.error) {
  throw result.error;
}

const text = result.stderr;
const integratedMatch = text.match(/I:\s*(-?[0-9.]+)\s*LUFS/g);
const peakMatch = text.match(/Peak:\s*(-?[0-9.]+)\s*dBFS/g);
const integrated = integratedMatch
  ? Number(integratedMatch[integratedMatch.length - 1].match(/-?[0-9.]+/)[0])
  : Number.NaN;
const truePeak = peakMatch
  ? Number(peakMatch[peakMatch.length - 1].match(/-?[0-9.]+/)[0])
  : Number.NaN;

console.log(`audio-check: ${path.relative(process.cwd(), input).replaceAll("\\", "/")}`);
console.log(
  `Integrated loudness: ${Number.isFinite(integrated) ? `${integrated.toFixed(1)} LUFS` : "not found"}`,
);
console.log(
  `True peak: ${Number.isFinite(truePeak) ? `${truePeak.toFixed(1)} dBTP` : "not found"}`,
);
console.log("Target: about -14 LUFS integrated; true peak at or below -1 dBTP.");

if (!Number.isFinite(integrated) || Math.abs(integrated + 14) > 1) {
  console.warn("WARN: integrated loudness is outside the -14 LUFS target.");
}
if (!Number.isFinite(truePeak) || truePeak > -1) {
  console.warn("WARN: true peak is above -1 dBTP.");
}
