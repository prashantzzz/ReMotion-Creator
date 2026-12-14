#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const MODEL_ID = process.env.ELEVENLABS_MODEL_ID ?? "eleven_v3";
const OUTPUT_FORMAT = process.env.ELEVENLABS_OUTPUT_FORMAT ?? "mp3_44100_128";
// eleven_v3 stability accepts 0.0 (Creative), 0.5 (Natural), or 1.0 (Robust)
const STABILITY = Number.parseFloat(process.env.ELEVENLABS_STABILITY ?? "0.5");
const VOICE_DIR = path.join(process.cwd(), "public", "voice");
const ORIGINALS_DIR = path.join(VOICE_DIR, "_originals");
const LAUNCH_CONFIG_PATH = path.join(process.cwd(), "src", "config", "launchConfig.ts");
const PREP_ONLY = process.argv.includes("--prep-only");

function readEnvFile(key) {
  if (process.env[key]) return process.env[key].trim();
  const envPath = path.join(process.cwd(), ".env");
  if (!fs.existsSync(envPath)) return "";
  const content = fs.readFileSync(envPath, "utf8");
  const match = content.match(
    new RegExp(`^${key}\\s*=\\s*["']?([^"'\\r\\n]+)["']?`, "m"),
  );
  return match ? match[1].trim() : "";
}

function getCliArg(prefix) {
  const hit = process.argv.find((arg) => arg.startsWith(prefix));
  return hit ? hit.slice(prefix.length).trim() : "";
}

const SEGMENTS = [
  {
    id: "00-intro",
    targetMaxSec: 3.55,
    text: "[excited] Meet NextRep. [pause] Train with intention.",
  },
  {
    id: "01-next-move",
    targetMaxSec: 3.55,
    text: "Open the app, [pause] and your next workout is already waiting.",
  },
  {
    id: "02-workout-log",
    targetMaxSec: 4.1,
    text: "Log your set in a tap — [pause] [softly] and your rest timer starts itself.",
  },
  {
    id: "03-exercise-demo",
    targetMaxSec: 4.1,
    text: "Check your form in 3D, [pause] [excited] and see every muscle working.",
  },
  {
    id: "04-muscle-balance",
    targetMaxSec: 4.0,
    text: "Spot what’s well-trained — [pause] and what needs work next.",
  },
  {
    id: "05-progress-views",
    targetMaxSec: 5.5,
    text: "Track your PRs, [pause] [excited] watch your strength climb, and prove every week of volume.",
  },
  {
    id: "06-share-card",
    targetMaxSec: 3.2,
    text: "[excited] Finish strong — [pause] and share your win anywhere.",
  },
  {
    id: "07-outro",
    targetMaxSec: 5.7,
    text: "[softly] Four signature themes, built for your focus. [pause] [excited] Your next rep starts now.",
  },
];

function getDurationSec(filePath) {
  const res = spawnSync(
    "ffprobe",
    ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", filePath],
    { encoding: "utf8" },
  );
  return Number.parseFloat((res.stdout || "0").trim()) || 0;
}

function findRawOriginal(id) {
  for (const ext of [".mp3", ".wav", ".m4a", ".aac", ".ogg", ".flac"]) {
    const candidate = path.join(ORIGINALS_DIR, `${id}${ext}`);
    if (fs.existsSync(candidate)) return candidate;
  }
  return "";
}

async function fetchElevenLabsAudio(apiKey, voiceId, text) {
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}?output_format=${encodeURIComponent(OUTPUT_FORMAT)}`;
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "xi-api-key": apiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      text,
      model_id: MODEL_ID,
      voice_settings: {
        stability: STABILITY,
        similarity_boost: 0.75,
      },
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`ElevenLabs API error (${response.status}): ${errText}`);
  }

  return Buffer.from(await response.arrayBuffer());
}

function prepToWav(inputPath, outputPath) {
  const prep = spawnSync(
    "ffmpeg",
    [
      "-y",
      "-hide_banner",
      "-loglevel",
      "error",
      "-i",
      inputPath,
      "-af",
      "silenceremove=start_periods=1:start_duration=0.02:start_threshold=-45dB:detection=peak,areverse,silenceremove=start_periods=1:start_duration=0.05:start_threshold=-45dB:detection=peak,areverse,loudnorm=I=-15:TP=-1.5:LRA=11",
      "-ar",
      "48000",
      "-ac",
      "1",
      "-c:a",
      "pcm_s16le",
      outputPath,
    ],
    { encoding: "utf8" },
  );

  if (prep.status !== 0) {
    throw new Error(`FFmpeg prep failed for ${inputPath}: ${prep.stderr}`);
  }
}

async function main() {
  fs.mkdirSync(VOICE_DIR, { recursive: true });
  fs.mkdirSync(ORIGINALS_DIR, { recursive: true });

  const apiKey = readEnvFile("ELEVENLABS_API_KEY");
  const voiceId = getCliArg("--voice=") || readEnvFile("ELEVENLABS_VOICE_ID");

  if (!PREP_ONLY) {
    if (!apiKey) {
      console.error("Missing ELEVENLABS_API_KEY.");
      console.error('PowerShell: $env:ELEVENLABS_API_KEY="your-key-here"');
      console.error("Or download clips from ElevenLabs Web UI into public/voice/_originals/ and run: npm run generate-vo -- --prep-only");
      process.exit(1);
    }
    if (!voiceId) {
      console.error("Missing ELEVENLABS_VOICE_ID (your chosen young speaker Voice ID from ElevenLabs).");
      console.error('PowerShell: $env:ELEVENLABS_VOICE_ID="your-voice-id" (or pass --voice=your-voice-id)');
      process.exit(1);
    }
    console.log(`Generating ${SEGMENTS.length} ElevenLabs (${MODEL_ID}, stability=${STABILITY}) lines for voice ${voiceId}...`);
  } else {
    console.log(`Prep-only mode: normalizing existing audio in public/voice/_originals/ -> public/voice/`);
  }

  let missing = 0;
  for (const segment of SEGMENTS) {
    const finalOut = path.join(VOICE_DIR, `${segment.id}.wav`);
    let rawSource = findRawOriginal(segment.id);

    if (!PREP_ONLY) {
      const ext = OUTPUT_FORMAT.startsWith("mp3") ? ".mp3" : ".wav";
      rawSource = path.join(ORIGINALS_DIR, `${segment.id}${ext}`);
      const audioBytes = await fetchElevenLabsAudio(apiKey, voiceId, segment.text);
      fs.writeFileSync(rawSource, audioBytes);
    } else if (!rawSource) {
      console.warn(`  MISSING: public/voice/_originals/${segment.id}.(mp3|wav)`);
      missing += 1;
      continue;
    }

    prepToWav(rawSource, finalOut);
    const dur = getDurationSec(finalOut);
    const status =
      dur <= segment.targetMaxSec
        ? "OK"
        : `OVER (+${(dur - segment.targetMaxSec).toFixed(2)}s)`;
    console.log(
      `  ${segment.id}.wav  ${dur.toFixed(2)}s / max ${segment.targetMaxSec.toFixed(2)}s  [${status}]`,
    );
  }

  if (missing > 0) {
    console.error(`Missing ${missing} original file(s) in public/voice/_originals/. Skipping voiceoverEnabled toggle.`);
    process.exit(1);
  }

  if (fs.existsSync(LAUNCH_CONFIG_PATH)) {
    const configSource = fs.readFileSync(LAUNCH_CONFIG_PATH, "utf8");
    if (configSource.includes("voiceoverEnabled: false")) {
      fs.writeFileSync(
        LAUNCH_CONFIG_PATH,
        configSource.replace("voiceoverEnabled: false", "voiceoverEnabled: true"),
      );
      console.log("Enabled voiceoverEnabled: true in src/config/launchConfig.ts");
    }
  }

  console.log("Done! Run `npx tsc --noEmit` and `npm run render:half` (or `npm run render`) to include the voiceover.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
