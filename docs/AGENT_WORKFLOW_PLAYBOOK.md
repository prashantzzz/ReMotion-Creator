# Agent Workflow Playbook — Any Launch or Explainer Video

Follow these 6 sequential stages whenever adapting this studio for a new mobile app, web product, or feature explainer video. Complete verification at the end of each stage before moving on.

---

## Stage 0 — Ingest & Visual Audit

1. Collect screen recordings (`raw-clips/`) and high-resolution screenshots (optional hero stills for outro cards & thumbnails).
2. Normalize all clips to constant frame rate (`FPS` from `src/config/video.json`, H.264 `yuv420p`) and generate visual inspection sheets:
   ```sh
   npm run prep-clips
   npm run scene-sheets
   ```
3. **Never guess timestamps from memory.** Inspect every `public/frames/*-sheet.jpg` and check `config/clips.json` (`durationSec`, `width`, `height`) to identify:
   - Exact tap / tab-switch / animation-complete moments for frame-synced SFX (`atSec`).
   - Idle lead-in or dead frames to trim (`trimStartSec`, `trimEndSec`).
   - Very short high-value clips (`< 2.5 s`) that need slow-motion dilation (`playbackRate`, e.g., `0.49` stretches a `1.9 s` clip smoothly to `3.8 s`).
4. If adding a motion background loop (e.g., `public/bg/*.mp4`), grade raw stock video via FFmpeg so contrast is crisp and luminance stays low enough (`#050907` dark studio base) that white/accent captions pop effortlessly, using a ping-pong reverse-concat loop for seamless infinite looping.

---

## Stage 1 — Storyboard & Structural Config (`launchConfig.ts`)

Design a **30–40 second** narrative arc where every scene teaches **one clear idea**:

| Beat | Target Duration | Visual Role |
| --- | --- | --- |
| **Intro Lockup** | `2.5–4.0 s` | App icon 3D flip reveal + 3–5 word value prop (`Train with intention.`) |
| **Scene 1 (`arrival`)** | `3.5–4.5 s` | Immediate core "aha" screen + opening callout badge |
| **Scenes 2..N (`push-in`, `orbit`, `reverse-orbit`, `tab-sweep`, `hero-pop`)** | `3.5–6.2 s` each | Distinct workflows alternating Left/Right callouts & opposing whip-pan directions |
| **Short Hero Proof (`hero-pop`)** | `>= 3.0 s` | Summary / Shareable result card (`playbackRate: ~0.5` if source clip is short) |
| **Outro Showcase (`OutroThemesCard` or CTA card)** | `5.0–6.5 s` | 3–4 fanned screens/themes, closing headline, and store badge (`get-it-on-google-play-badge.png`) |

Update `src/config/launchConfig.ts` (`appName`, `brand`, `intro`, `scenes`, `outro`) keeping `musicFile: null` and `voiceoverEnabled: false` during visual prototyping.

---

## Stage 2 — Visual Verification (Silent Render Pass)

1. Run `npx tsc --noEmit`.
2. Render 1-frame spot checks on complex transitions or fast preview (`npm run render:half`) and extract a 4x4 contact sheet using FFmpeg (`fps=16/<totalSec>,scale=270:-2,tile=4x4`) + inspect via image reader.
3. Verify:
   - Captions stay inside safe zones (`top >= 180 px`, `bottom >= 320 px` vertical) and contrast cleanly over the motion backdrop.
   - `FloatingCallout` cards never cover active UI buttons/modals (`560 px` vertical / `460 px` landscape, legible `>= 18 px` body & `64×64` icon tiles).
   - 3D phone edges, rear camera bump, and specular glass sweep look grounded during max `rotateY` swings.
4. **Stop and get user approval on pacing & visuals** before layering full sound/voiceover.

---

## Stage 3 — Voiceover Scripting, Generation & Zero-Overlap Calibration

1. Write concise conversational VO lines matched strictly to each scene's concept (`~2.2 words/sec` natural delivery, never dense feature lists). If using ElevenLabs `eleven_v3` (`scripts/generate-voiceover.mjs`), insert expressiveness tags sparingly (`[excited]`, `[softly]`, `[pause]`).
2. Generate WAVs into `public/voice/` (`npm run generate-vo`), keeping raw MP3s in `public/voice/_originals/` and normalising WAVs to `48 kHz` / `-15 LUFS`.
3. **Measure exact duration of every generated `.wav` file with `ffprobe`.**
4. Adjust `intro.durationSec`, `scene.trimEndSec`, `outro.durationSec`, and `voiceover.atSec` + `voiceover.durationSec` in `launchConfig.ts` so:
   - Every clip starts cleanly after the previous clip ends with **`+0.30 s` to `+0.65 s` breathing gap** (`Math.round(transitionSec * fps)` overlap in `TransitionSeries` must be factored into scene start offsets!).
   - Every narrator phrase ends cleanly at least `0.35 s` before composition end.

---

## Stage 4 — Frame-Synced SFX & Audition Loop

1. Map UI interactions (`click`, `tap`, `toggle`, `glass`), motion transitions (`whoosh`, `whoosh-medium`, `whoosh-fast`, `themes-transition`), callouts (`pop`, `impact`), and data reveals (`chart`, `countup`) in `launchConfig.ts` + `config/sfx-map.json`.
2. Verify `peakAtSec` in `config/sfx-map.json` reflects the real audio transient sample offset of each WAV.
3. **Never replace rejected SFX blindly.** Generate a single concatenated audition track (`out/<app>-sfx-audition.wav` with `1.0 s` silent gaps + timestamped markdown legend), **listen to every candidate directly**, remove anything harsh/chiptune/siren-like, let the user choose winners (`1A, 2B`), install to `public/sfx/` (keeping `_originals/`), and log in `config/audio-licenses.md`.

---

## Stage 5 — Background Music & Final Mix Calibration

1. Test candidate music at its target `musicStartSec` alongside VO + SFX using FFmpeg before committing a long Remotion render.
2. Choose `musicBaseVolume` (`~0.14` for dense vocal/rap beds; `~0.25–0.30` for instrumental beds) with `musicVoDuckAmount` (`0.35–0.42`) and curved `musicFadeOutSec` (`2.2–2.8 s`).
3. Ensure `npx tsc --noEmit` exits `0`, run `npm run render:half`, and check loudness:
   ```sh
   npm run audio-check -- out/launch-preview.mp4
   ```
   - Target: **`Integrated loudness: -14 ± 1 LUFS`** and **`True peak: <= -1.0 dBTP`**.
   - Listen to extracted intro, mid-section, and outro WAV segments to confirm zero clipping, crisp VO intelligibility, and smooth fade-out.

---

## Stage 6 — Full-Resolution Exports & Thumbnails

1. Close any open media player locking files in `out/`.
2. Run typecheck, full `LaunchVertical` (`1080×1920`), full `LaunchLandscape` (`1920×1080`), and verify `audio-check`:
   ```sh
   npx tsc --noEmit
   npm run render
   npm run render:landscape
   npm run audio-check -- out/launch-vertical.mp4
   ```
3. Render `1280×720` landscape & `1080×1920` vertical thumbnails (`YouTubeThumbnail` and `VerticalThumbnail`) and inspect both visually for mobile feed readability + store safe zones.
