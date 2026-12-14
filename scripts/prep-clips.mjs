#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const VIDEO_CONFIG = JSON.parse(
  fs.readFileSync(path.join(ROOT, "src", "config", "video.json"), "utf8"),
);
const FPS = VIDEO_CONFIG.fps;
const RAW_DIR = path.join(ROOT, "raw-clips");
const OUT_DIR = path.join(ROOT, "public", "clips");
const CONFIG_FILE = path.join(ROOT, "config", "clips.json");
const VIDEO_EXTENSIONS = new Set([
  ".mp4",
  ".mov",
  ".m4v",
  ".webm",
  ".mkv",
  ".avi",
]);
const keepAudio = process.argv.includes("--keep-audio");
const force = process.argv.includes("--force");

const run = (command, args) => {
  const result = spawnSync(command, args, {
    encoding: "utf8",
    maxBuffer: 32 * 1024 * 1024,
  });
  if (result.error) {
    throw result.error;
  }
  return result;
};

const probe = (file) => {
  const result = run("ffprobe", [
    "-v",
    "error",
    "-print_format",
    "json",
    "-show_streams",
    "-show_format",
    file,
  ]);
  if (result.status !== 0) {
    throw new Error(result.stderr.trim() || `ffprobe failed: ${file}`);
  }
  return JSON.parse(result.stdout);
};

const parseRate = (value) => {
  if (!value || value === "0/0") {
    return 0;
  }
  const [numerator, denominator] = value.split("/").map(Number);
  if (!denominator) {
    return Number(value) || 0;
  }
  return numerator / denominator;
};

const walk = (directory) => {
  if (!fs.existsSync(directory)) {
    return [];
  }
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      return walk(fullPath);
    }
    return VIDEO_EXTENSIONS.has(path.extname(entry.name).toLowerCase())
      ? [fullPath]
      : [];
  });
};

const sanitizeBase = (file) => {
  const base = path
    .basename(file, path.extname(file))
    .replace(/[^a-zA-Z0-9._-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return base || "clip";
};

const relative = (file) =>
  path.relative(ROOT, file).replaceAll("\\", "/");

fs.mkdirSync(RAW_DIR, { recursive: true });
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(path.dirname(CONFIG_FILE), { recursive: true });

let previous = { clips: [] };
if (fs.existsSync(CONFIG_FILE)) {
  try {
    previous = JSON.parse(fs.readFileSync(CONFIG_FILE, "utf8"));
  } catch {
    previous = { clips: [] };
  }
}
const previousByFile = new Map(
  (previous.clips ?? []).map((clip) => [clip.file, clip]),
);

const files = walk(RAW_DIR).sort();
const usedNames = new Set();
const clips = [];
let encoded = 0;
let skipped = 0;
const errors = [];

for (const input of files) {
  try {
    const source = probe(input);
    const video = source.streams?.find(
      (stream) => stream.codec_type === "video",
    );
    if (!video) {
      throw new Error("no video stream");
    }

    const audio = source.streams?.some(
      (stream) => stream.codec_type === "audio",
    );
    const durationSec = Number(
      source.format?.duration ?? video.duration ?? 0,
    );
    const sourceFps = parseRate(video.avg_frame_rate);
    const nominalFps = parseRate(video.r_frame_rate);
    const isVariableFrameRate =
      sourceFps > 0 &&
      nominalFps > 0 &&
      Math.abs(sourceFps - nominalFps) > Math.max(sourceFps, nominalFps) * 0.01;
    const sourceRotation = Number(
      video.tags?.rotate ??
        video.side_data_list?.find((item) => item.rotation !== undefined)
          ?.rotation ??
        0,
    );

    let base = sanitizeBase(input);
    if (usedNames.has(base)) {
      let counter = 2;
      while (usedNames.has(`${base}-${counter}`)) {
        counter += 1;
      }
      base = `${base}-${counter}`;
    }
    usedNames.add(base);

    const output = path.join(OUT_DIR, `${base}.mp4`);
    const outputExists = fs.existsSync(output);

    if (!outputExists || force) {
      const args = ["-y", "-i", input];
      if (keepAudio) {
        args.push("-map", "0:v:0", "-map", "0:a:0?");
      } else {
        args.push("-an");
      }
      args.push(
        "-vf",
        `fps=${FPS},scale=trunc(iw/2)*2:trunc(ih/2)*2,setsar=1`,
        "-c:v",
        "libx264",
        "-preset",
        "medium",
        "-crf",
        "18",
        "-pix_fmt",
        "yuv420p",
        "-movflags",
        "+faststart",
      );
      if (keepAudio) {
        args.push("-c:a", "aac", "-b:a", "192k");
      }
      args.push(output);

      const result = run("ffmpeg", args);
      if (result.status !== 0) {
        throw new Error(result.stderr.trim().split("\n").slice(-4).join(" "));
      }
      encoded += 1;
    } else {
      skipped += 1;
    }

    const normalized = probe(output);
    const normalizedVideo = normalized.streams?.find(
      (stream) => stream.codec_type === "video",
    );
    const existing = previousByFile.get(`${base}.mp4`);

    clips.push({
      id: base,
      source: relative(input),
      file: `${base}.mp4`,
      path: relative(output),
      durationSec: Math.round(Number(normalized.format?.duration ?? durationSec) * 1000) / 1000,
      sourceFps: Math.round(sourceFps * 1000) / 1000,
      width: normalizedVideo?.width ?? video.width,
      height: normalizedVideo?.height ?? video.height,
      sourceRotation,
      isVariableFrameRate,
      hasAudio: Boolean(audio),
      audioDropped: Boolean(audio) && !keepAudio,
      audioKept: Boolean(audio) && keepAudio,
      sceneChangesSec: existing?.sceneChangesSec ?? [],
    });

    console.log(
      `${outputExists && !force ? "kept" : "encoded"} ${relative(output)}  ${Math.round(durationSec * 10) / 10}s  ${video.width}x${video.height}  ${sourceFps.toFixed(3)}fps${isVariableFrameRate ? " VFR" : ""}${audio ? " +audio" : ""}`,
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    errors.push(`${relative(input)}: ${message}`);
    console.error(`failed ${relative(input)}: ${message}`);
  }
}

const output = {
  generatedAt: new Date().toISOString(),
  fps: FPS,
  keepAudio,
  clips,
};
fs.writeFileSync(CONFIG_FILE, `${JSON.stringify(output, null, 2)}\n`);

console.log(
  `prep-clips: ${clips.length} clips, ${encoded} encoded, ${skipped} kept, ${errors.length} failed -> ${relative(CONFIG_FILE)}`,
);
if (errors.length > 0) {
  process.exitCode = 1;
}
