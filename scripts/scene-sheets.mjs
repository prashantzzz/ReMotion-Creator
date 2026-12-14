#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const CONFIG_FILE = path.join(ROOT, "config", "clips.json");
const CLIPS_DIR = path.join(ROOT, "public", "clips");
const FRAMES_DIR = path.join(ROOT, "public", "frames");
const TILE_COLUMNS = 4;
const TILE_ROWS = 3;
const TILE_COUNT = TILE_COLUMNS * TILE_ROWS;

const run = (command, args) => {
  const result = spawnSync(command, args, {
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
  if (result.error) {
    throw result.error;
  }
  return result;
};

const fontCandidates = [
  "C:/Windows/Fonts/arial.ttf",
  "C:/Windows/Fonts/segoeui.ttf",
  "/System/Library/Fonts/Supplemental/Arial.ttf",
  "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
];
const fontFile = fontCandidates.find((candidate) => fs.existsSync(candidate));

const drawTimestamp = () => {
  const common =
    "fontcolor=white:fontsize=18:box=1:boxcolor=black@0.68:boxborderw=6:x=8:y=8";
  if (!fontFile) {
    return `drawtext=font='Sans':text='%{pts\\:hms}':${common}`;
  }
  const escaped = fontFile
    .replaceAll("\\", "/")
    .replaceAll(":", "\\:");
  return `drawtext=fontfile='${escaped}':text='%{pts\\:hms}':${common}`;
};

const detectSceneChanges = (file) => {
  const result = run("ffmpeg", [
    "-hide_banner",
    "-i",
    file,
    "-vf",
    "select='gt(scene,0.3)',showinfo",
    "-an",
    "-f",
    "null",
    "-",
  ]);
  if (result.status !== 0) {
    throw new Error(result.stderr.trim().split("\n").slice(-3).join(" "));
  }
  const timestamps = [...result.stderr.matchAll(/pts_time:([0-9.]+)/g)]
    .map((match) => Number(match[1]))
    .filter((value) => Number.isFinite(value) && value > 0.05);
  return [...new Set(timestamps.map((value) => Math.round(value * 1000) / 1000))];
};

const makeContactSheet = (file, output, durationSec) => {
  const sampleFps = Math.max(
    0.01,
    Math.min(2, TILE_COUNT / Math.max(0.5, durationSec)),
  );
  const filter = [
    `fps=${sampleFps.toFixed(6)}`,
    "scale=270:-2",
    drawTimestamp(),
    `tile=${TILE_COLUMNS}x${TILE_ROWS}:padding=6:margin=6:color=0x0B0F14`,
  ].join(",");

  const result = run("ffmpeg", [
    "-y",
    "-hide_banner",
    "-i",
    file,
    "-vf",
    filter,
    "-frames:v",
    "1",
    "-q:v",
    "3",
    output,
  ]);
  if (result.status !== 0) {
    throw new Error(result.stderr.trim().split("\n").slice(-3).join(" "));
  }
};

fs.mkdirSync(FRAMES_DIR, { recursive: true });

if (!fs.existsSync(CONFIG_FILE)) {
  console.error("scene-sheets: config/clips.json missing — run npm run prep-clips first.");
  process.exit(1);
}

const config = JSON.parse(fs.readFileSync(CONFIG_FILE, "utf8"));
const clips = config.clips ?? [];
if (clips.length === 0) {
  console.log("scene-sheets: no clips in config/clips.json.");
  process.exit(0);
}

let failed = 0;
for (const clip of clips) {
  const input = path.join(CLIPS_DIR, clip.file);
  if (!fs.existsSync(input)) {
    console.error(`scene-sheets: missing ${path.relative(ROOT, input)}`);
    failed += 1;
    continue;
  }

  try {
    const sceneChangesSec = detectSceneChanges(input);
    const sheetName = `${clip.id}-sheet.jpg`;
    const sheetPath = path.join(FRAMES_DIR, sheetName);
    makeContactSheet(input, sheetPath, clip.durationSec);

    clip.sceneChangesSec = sceneChangesSec;
    clip.contactSheet = path
      .relative(ROOT, sheetPath)
      .replaceAll("\\", "/");

    console.log(
      `${clip.file}: ${sceneChangesSec.length} scene cuts -> ${clip.contactSheet}`,
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`scene-sheets: ${clip.file} failed: ${message}`);
    failed += 1;
  }
}

config.sceneSheetsGeneratedAt = new Date().toISOString();
fs.writeFileSync(CONFIG_FILE, `${JSON.stringify(config, null, 2)}\n`);

console.log(
  `scene-sheets: ${clips.length - failed}/${clips.length} sheets -> public/frames/`,
);
if (failed > 0) {
  process.exitCode = 1;
}
