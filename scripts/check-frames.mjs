#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const [, , compositionId = "LaunchVertical", framesArg = "0,60,120", ...rest] =
  process.argv;
const scaleArg = rest.find((arg) => arg.startsWith("--scale="));
const scale = scaleArg ? scaleArg.split("=")[1] : "0.5";
const frames = framesArg
  .split(",")
  .map((value) => Number(value.trim()))
  .filter((value) => Number.isInteger(value) && value >= 0);

if (frames.length === 0) {
  console.error(
    "Usage: node scripts/check-frames.mjs <CompositionId> <frame1,frame2,...> [--scale=0.5]",
  );
  process.exit(1);
}

const FRAMES_DIR = path.join(process.cwd(), "public", "frames");
fs.mkdirSync(FRAMES_DIR, { recursive: true });

console.log(
  `check-frames: ${compositionId} @ scale ${scale}, frames ${frames.join(", ")}`,
);

for (const frame of frames) {
  const output = path.join(
    FRAMES_DIR,
    `${compositionId}-f${String(frame).padStart(5, "0")}.png`,
  );
  const result = spawnSync(
    "npx",
    [
      "remotion",
      "still",
      compositionId,
      output,
      `--frame=${frame}`,
      `--scale=${scale}`,
    ],
    {
      stdio: "inherit",
      shell: process.platform === "win32",
      timeout: 180000,
    },
  );
  if (result.status !== 0) {
    console.error(`check-frames: frame ${frame} failed`);
    process.exit(result.status ?? 1);
  }
  console.log(
    `check-frames: wrote ${path.relative(process.cwd(), output).replaceAll("\\", "/")}`,
  );
}
