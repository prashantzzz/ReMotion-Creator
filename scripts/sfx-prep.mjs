#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const SFX_DIR = path.join(process.cwd(), "public", "sfx");
const ORIGINALS_DIR = path.join(SFX_DIR, "_originals");
const CODECS = {
  ".wav": ["-c:a", "pcm_s16le"],
  ".mp3": ["-c:a", "libmp3lame", "-b:a", "192k"],
  ".m4a": ["-c:a", "aac", "-b:a", "192k"],
  ".aac": ["-c:a", "aac", "-b:a", "192k"],
  ".flac": ["-c:a", "flac"],
  ".aiff": ["-c:a", "pcm_s16be"],
};

fs.mkdirSync(SFX_DIR, { recursive: true });
fs.mkdirSync(ORIGINALS_DIR, { recursive: true });

const files = fs
  .readdirSync(SFX_DIR)
  .filter((file) => !file.startsWith("_"))
  .filter((file) => CODECS[path.extname(file).toLowerCase()]);

if (files.length === 0) {
  console.log("sfx-prep: no files in public/sfx/.");
  process.exit(0);
}

let processed = 0;
const failures = [];

for (const file of files) {
  const target = path.join(SFX_DIR, file);
  const original = path.join(ORIGINALS_DIR, file);
  const extension = path.extname(file).toLowerCase();

  if (!fs.existsSync(original)) {
    fs.copyFileSync(target, original);
  }

  const temp = path.join(SFX_DIR, `.tmp-${file}`);
  const result = spawnSync(
    "ffmpeg",
    [
      "-y",
      "-hide_banner",
      "-i",
      original,
      "-af",
      "silenceremove=start_periods=1:start_duration=0.005:start_threshold=-50dB:detection=peak,loudnorm=I=-18:TP=-2:LRA=11",
      "-ar",
      "48000",
      "-ac",
      "1",
      ...CODECS[extension],
      temp,
    ],
    { encoding: "utf8", maxBuffer: 16 * 1024 * 1024 },
  );

  if (result.error) {
    throw result.error;
  }
  if (result.status !== 0) {
    const message = result.stderr.trim().split("\n").slice(-3).join(" ");
    failures.push(`${file}: ${message}`);
    console.error(`sfx-prep: ${file} failed: ${message}`);
    fs.rmSync(temp, { force: true });
    continue;
  }

  fs.rmSync(target, { force: true });
  fs.renameSync(temp, target);
  processed += 1;
  console.log(`sfx-prep: ${file} trimmed + normalized (original in _originals/)`);
}

console.log(
  `sfx-prep: ${processed}/${files.length} processed. Delete public/sfx/_originals/<file> to start over from a new download.`,
);
if (failures.length > 0) {
  process.exitCode = 1;
}
