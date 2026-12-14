# Agent Guide — App Launch Video Studio

Read this before editing anything. This project turns screen recordings and UI screenshots into 60 fps product launch or explainer videos (**Vertical 1080×1920** + **Landscape 1920×1080**) and store/social thumbnails (**1280×720** + **1080×1920**) with 3D device choreography, transient-synced SFX, AI voiceover ducking, and local-only rendering.

## Deep Reference Docs (Read the Relevant Doc Before Changing That System)

- [docs/AGENT_WORKFLOW_PLAYBOOK.md](docs/AGENT_WORKFLOW_PLAYBOOK.md) — Stage-by-stage SOP to take any new app/product from raw footage to final multi-format export.
- [docs/MOTION_AND_3D_CHOREOGRAPHY.md](docs/MOTION_AND_3D_CHOREOGRAPHY.md) — Three.js hardware rig (`fov: 28`), lighting, 6 motion presets, callouts, transitions, and thumbnail layouts.
- [docs/SOUND_DESIGN_AND_AUDIO_MIXING.md](docs/SOUND_DESIGN_AND_AUDIO_MIXING.md) — SFX curation & auditioning, `peakAtSec` alignment, VO zero-overlap timing, VO+SFX music ducking, and `-14 LUFS / <= -1 dBTP` mastering.
- [docs/RENDERING_PERFORMANCE_AND_PUBLISHING.md](docs/RENDERING_PERFORMANCE_AND_PUBLISHING.md) — Remotion `@remotion/media` APIs, GPU/concurrency timeout prevention, and YouTube / Google Play / Shorts export standards.

## Hard Rules

- **Remotion Free License & local-only rendering:** Never add cloud rendering, paid SaaS video services, or external upload steps.
- **Verify APIs before coding:** Check Remotion APIs via the `remotion-docs` skill (e.g., `@remotion/media` `trimBefore` expects **frames**, not seconds). Verify Remocn props at `https://remocn.dev/llms-components.txt`. Never invent props or overwrite patched Remocn files (`src/lib/remocn/glide.ts`, `kinetic-center-build`).
- **Single source of truth for timing & dimensions:** FPS and canvas sizes live in `src/config/video.json`. Always derive frames via `useVideoConfig().fps` or `secondsToFrames()` — never hardcode `60`.
- **Protect originals:** Never overwrite `raw-clips/`, `public/sfx/_originals/`, `public/voice/_originals/`, or user-supplied files in `public/music/`. Never download external audio without explicit user permission.
- **Pacing & safe zones:** One clear idea per scene. Hook in under `2 s` (or crisp brand intro), feature beats `3–6 s` sized strictly around actual voiceover duration with **zero VO overlap**, outro CTA `>= 2 s`. Keep text inside vertical safe zones (top `~180 px`, bottom `~320 px` at `1080×1920`).
- **Stage-gated execution:** Work one stage at a time, visually inspect frames/sheets and audio clips directly before showing the user, and get explicit approval before running full-resolution (`render` / `render:landscape`) exports.
- **Keep `out/` ignored:** Always keep `out/`, `node_modules/`, `.env*`, `public/frames/`, and massive raw source video folders in `.gitignore`.

## Core Commands

```sh
npm run dev                 # Remotion Studio (all video + thumbnail compositions)
npm run prep-clips          # raw-clips/ -> public/clips/ (CFR H.264) + config/clips.json
npm run scene-sheets        # contact sheets + cut timestamps -> public/frames/
npm run check-frames -- LaunchVertical 0,150,300 --scale=0.5
npm run generate-sfx        # local FFmpeg SFX synthesis (keeps existing files)
npm run sfx-prep            # trim silence + loudnorm to LUFS target (originals preserved)
npm run generate-vo         # ElevenLabs v3 VO WAVs -> public/voice/ + _originals/
npm run audio-check -- out/launch-preview.mp4   # must hit ~-14 LUFS & <= -1 dBTP
npm run render:half         # fast vertical preview -> out/launch-preview.mp4
npm run render              # full 1080×1920 vertical -> out/launch-vertical.mp4
npm run render:landscape    # full 1920×1080 landscape -> out/launch-landscape.mp4
npx remotion still YouTubeThumbnail out/youtube-thumbnail.png --image-format=png
npx remotion still VerticalThumbnail out/youtube-thumbnail-vertical.png --image-format=png
npx tsc --noEmit            # mandatory gate before any render
```

## Primary Edit Points

- `src/config/launchConfig.ts` — Main control deck: brand colors/fonts, background video, intro/outro copy, `scenes` (`SceneConfig[]`), callouts, SFX cues, VO files/durations, and music settings.
- `config/sfx-map.json` — Maps `SfxEventName` keys (`src/lib/audio.ts`) to `public/sfx/*` files, `peakAtSec` offsets, and mix gains.
- `config/audio-licenses.md` — Mandatory clearance ledger for every sound & music track.
- `src/Root.tsx` — Registers `LaunchVertical`, `LaunchLandscape`, `YouTubeThumbnail`, and `VerticalThumbnail`.
- `remotion.config.ts` — `angle` WebGL renderer, `concurrency=3`, `delayRenderTimeoutInMilliseconds=120000`, `crf=18`, `jpegQuality=95`.
