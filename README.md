# App Launch Video Studio (Remotion + Three.js + AI Audio Pipeline)

A local-first, config-driven Remotion studio engineered to turn raw mobile/web screen recordings into 60 fps product launch & explainer videos (**1080×1920** vertical + **1920×1080** landscape) and store/social thumbnails (**1280×720** + **1080×1920**) with 3D device choreography, transient-synced SFX, voiceover ducking, and automated loudness verification.

> **For AI Agents:** Start with [AGENTS.md](AGENTS.md) and follow the stage-by-stage [Agent Workflow Playbook](docs/AGENT_WORKFLOW_PLAYBOOK.md).

## Architecture at a Glance

```text
├── AGENTS.md                         # AI agent hard rules, commands & edit entrypoints
├── docs/
│   ├── AGENT_WORKFLOW_PLAYBOOK.md    # End-to-end 6-stage SOP for any new app/explainer video
│   ├── MOTION_AND_3D_CHOREOGRAPHY.md # Three.js hardware rig, 6 camera presets, transitions & callouts
│   ├── SOUND_DESIGN_AND_AUDIO_MIXING.md # SFX sync (peakAtSec), VO pacing, ducking & -14 LUFS mastering
│   └── RENDERING_PERFORMANCE_AND_PUBLISHING.md # GPU/concurrency tuning, timeout fixes & YT/Play Store specs
├── config/
│   ├── clips.json                    # Auto-generated CFR clip metadata (from scripts/prep-clips.mjs)
│   ├── sfx-map.json                  # Semantic cue -> WAV file, peakAtSec transient, mix volume
│   └── audio-licenses.md             # Attribution & clearance ledger for all SFX/music
├── scripts/
│   ├── prep-clips.mjs                # Normalize raw-clips/ -> 60 fps CFR H.264 in public/clips/
│   ├── scene-sheets.mjs              # Generate contact sheets & detect scene-cut timestamps
│   ├── check-frames.mjs              # Render diagnostic PNG stills for specific frame numbers
│   ├── generate-sfx.mjs / sfx-prep.mjs # Local FFmpeg SFX synthesis & silence-trim/loudnorm
│   ├── generate-voiceover.mjs        # ElevenLabs v3 VO generator + -15 LUFS FFmpeg prep
│   └── audio-check.mjs               # Verify -14 ± 1 LUFS integrated & <= -1 dBTP true peak
├── src/
│   ├── config/
│   │   ├── video.json                # Single source of truth for FPS & vertical/landscape dimensions
│   │   └── launchConfig.ts           # Main edit file: brand, timing, scenes, callouts, SFX, VO, music
│   ├── lib/
│   │   ├── audio.ts                  # SfxEventName types & deterministic SFX+VO ducking envelope
│   │   └── remocn/glide.ts           # Patched 6-value matrix transform helpers for Remocn
│   ├── components/
│   │   ├── CinematicPhone.tsx        # Telephoto Three.js phone hardware + 6 camera choreography presets
│   │   ├── FloatingCallout.tsx       # Glassmorphic UI feature cards + Lucide icon tiles
│   │   ├── OutroThemesCard.tsx       # Fanned multi-card outro showcase + store CTA badge
│   │   ├── YouTubeThumbnail.tsx      # 1280×720 landscape + 1080×1920 vertical <Still> thumbnails
│   │   ├── KineticCaption.tsx        # Measured safe-zone captions
│   │   └── remocn/                   # Local Remocn backdrop, whip-pan, push-through & text reveals
│   └── scenes/
│       └── LaunchComposition.tsx     # Main timeline assembler (Background, TransitionSeries, Audio)
├── public/                           # Runtime media served via staticFile() (clips, bg, sfx, voice, music)
└── raw-clips/                        # Read-only source screen recordings
```

## Quick Start (New Launch or Explainer Video)

1. **Install & verify types:**
   ```sh
   npm install
   npx tsc --noEmit
   ```
2. **Ingest footage:** Drop screen recordings into `raw-clips/` and run:
   ```sh
   npm run prep-clips
   npm run scene-sheets
   ```
3. **Configure timeline:** Edit [src/config/launchConfig.ts](src/config/launchConfig.ts) (brand palette, intro/outro, scene trims synced to contact sheets, 3D `motion` presets, callouts, SFX, voiceover, and music).
4. **Preview & verify:**
   ```sh
   npx tsc --noEmit
   npm run render:half
   npm run audio-check -- out/launch-preview.mp4
   ```
5. **Export finals & thumbnails:**
   ```sh
   npm run render                  # 1080×1920 vertical -> out/launch-vertical.mp4
   npm run render:landscape        # 1920×1080 landscape -> out/launch-landscape.mp4
   npx remotion still YouTubeThumbnail out/youtube-thumbnail.png --image-format=png
   npx remotion still VerticalThumbnail out/youtube-thumbnail-vertical.png --image-format=png
   ```
