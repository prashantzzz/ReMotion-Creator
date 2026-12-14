#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const SFX_DIR = path.join(process.cwd(), "public", "sfx");
fs.mkdirSync(SFX_DIR, { recursive: true });

const encoderArgs = ["-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le"];

const specs = [
  {
    name: "whoosh-soft.wav",
    description: "soft filtered noise whoosh",
    args: [
      "-f",
      "lavfi",
      "-i",
      "anoisesrc=color=pink:duration=0.9:sample_rate=48000:amplitude=0.6",
      "-af",
      "highpass=f=180,lowpass=f=3600,afade=t=in:st=0:d=0.55:curve=qsin,afade=t=out:st=0.55:d=0.35:curve=qsin,volume=0.55",
    ],
  },
  {
    name: "tap-crisp.wav",
    description: "short UI tap",
    args: [
      "-f",
      "lavfi",
      "-i",
      "sine=frequency=1900:duration=0.09:sample_rate=48000",
      "-f",
      "lavfi",
      "-i",
      "anoisesrc=color=white:duration=0.025:sample_rate=48000:amplitude=0.5",
      "-filter_complex",
      "[0:a]afade=t=out:st=0.008:d=0.082:curve=exp,volume=0.55[a0];[1:a]highpass=f=900,lowpass=f=7000,afade=t=out:st=0:d=0.025:curve=exp,volume=0.45[a1];[a0][a1]amix=inputs=2:duration=longest:normalize=0,volume=0.9[out]",
      "-map",
      "[out]",
    ],
  },
  {
    name: "pop.wav",
    description: "round UI pop",
    args: [
      "-f",
      "lavfi",
      "-i",
      "aevalsrc=0.5*sin(2*PI*(650*t-700*t*t)):d=0.16:s=48000",
      "-af",
      "afade=t=in:st=0:d=0.004,afade=t=out:st=0.02:d=0.14:curve=exp,volume=0.65",
    ],
  },
  {
    name: "chime-gentle.wav",
    description: "gentle success chime",
    args: [
      "-f",
      "lavfi",
      "-i",
      "sine=frequency=880:duration=1.1:sample_rate=48000",
      "-f",
      "lavfi",
      "-i",
      "sine=frequency=1320:duration=1.1:sample_rate=48000",
      "-f",
      "lavfi",
      "-i",
      "sine=frequency=1760:duration=1.1:sample_rate=48000",
      "-filter_complex",
      "[0:a]afade=t=out:st=0.08:d=1.0:curve=exp,volume=0.32[a0];[1:a]afade=t=out:st=0.05:d=1.0:curve=exp,volume=0.2[a1];[2:a]afade=t=out:st=0.03:d=0.8:curve=exp,volume=0.12[a2];[a0][a1][a2]amix=inputs=3:duration=longest:normalize=0,volume=0.8[out]",
      "-map",
      "[out]",
    ],
  },
  {
    name: "riser-short.wav",
    description: "short tonal riser",
    args: [
      "-f",
      "lavfi",
      "-i",
      "aevalsrc=0.3*sin(2*PI*(180*t+700*t*t)):d=1.0:s=48000",
      "-af",
      "afade=t=in:st=0:d=0.75:curve=qsin,afade=t=out:st=0.9:d=0.1:curve=qsin,volume=0.6",
    ],
  },
];

let created = 0;
let kept = 0;
const failures = [];

for (const spec of specs) {
  const output = path.join(SFX_DIR, spec.name);
  if (fs.existsSync(output)) {
    kept += 1;
    console.log(`kept ${spec.name}`);
    continue;
  }

  const result = spawnSync(
    "ffmpeg",
    ["-y", "-hide_banner", ...spec.args, ...encoderArgs, output],
    { encoding: "utf8", maxBuffer: 16 * 1024 * 1024 },
  );

  if (result.error) {
    throw result.error;
  }
  if (result.status !== 0) {
    const message = result.stderr.trim().split("\n").slice(-3).join(" ");
    failures.push(`${spec.name}: ${message}`);
    console.error(`failed ${spec.name}: ${message}`);
    continue;
  }

  created += 1;
  console.log(`created ${spec.name} (${spec.description})`);
}

console.log(
  `generate-sfx: ${created} created, ${kept} kept, ${failures.length} failed -> public/sfx/`,
);
if (failures.length > 0) {
  process.exitCode = 1;
}
