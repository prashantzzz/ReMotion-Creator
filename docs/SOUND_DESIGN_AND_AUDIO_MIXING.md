# Sound Design, Voiceover Pacing & Audio Mixing Guide

Reference files: [src/lib/audio.ts](../src/lib/audio.ts), [config/sfx-map.json](../config/sfx-map.json), [config/audio-licenses.md](../config/audio-licenses.md), [scripts/generate-voiceover.mjs](../scripts/generate-voiceover.mjs), [scripts/audio-check.mjs](../scripts/audio-check.mjs).

---

## 1. Three-Layer Audio Hierarchy

Always mix in strict priority order so spoken explanation remains 100% intelligible:

1. **Voiceover (`volume: 0.76–0.80`)** — Lead signal centered (`-15 LUFS` normalized source WAVs, `-1.5 dBFS` peak ceiling).
2. **Foreground SFX (`volume: 0.23–0.58`)** — Transient-synced punctuation (`tap`, `click`, `toggle`, `pop`, `chart`, `countup`, `whoosh`).
3. **Background Music (`musicBaseVolume: 0.14–0.30`)** — Automatically ducked under BOTH active voiceover spans and SFX transients, fading smoothly out at the end card.

---

## 2. Transient-Aligned SFX Architecture (`peakAtSec`)

UI interactions and transitions only sound "locked to the frame" when the **loudest transient** lands on the visual hit frame — not frame zero of a riser/whoosh file.

In [config/sfx-map.json](../config/sfx-map.json), every cue specifies:
- `file`: path inside `public/`
- `peakAtSec`: measured sample position of the peak transient inside the WAV
- `volume`: calibrated Remotion mix gain

At render time (`LaunchComposition.tsx` `SfxLayer`):
```ts
const rawStart = event.peakFrame - Math.round(definition.peakAtSec * fps);
```
- **Transitions:** `resolveSfxEvents()` places transition whooshes (`whoosh`, `whoosh-medium`, `themes-transition`) with `peakFrame` centered on `scene.startFrame + transitionFrames / 2`.
- **Captions:** Places `pop` cleanly on `captionRevealSec`.

---

## 3. Tested Sound Aesthetics (What Works vs. What to Avoid)

Direct listening tests on mobile launch videos proved these acoustic rules:

### Keep / Approved Texture Palette
| Slot | Cue / Asset | Why It Works |
| --- | --- | --- |
| **Transition Sweep** | `cc0-whoosh-soft.wav`, `cc0-whoosh-medium.wav`, `cc0-whoosh-fast.wav` | Clean stereo filtered air movement; matches directional `whip-*` speeds without harsh hiss. |
| **UI Clicks / Taps / Toggles** | `cc0-tap-soft.wav`, `kenney-click-002.wav`, `kenney-toggle-001.wav`, `kenney-glass-004.wav` | Crisp micro-tactile clicks and glass pings that never sound bulky or arcade-like. |
| **Sub & Lockup Landings** | `cc0-boom-soft.wav`, `cc0-impact-deep.wav`, `cc0-sting-minimal.wav` | Warm low-end body (`impact-deep` > hard/thin hits) without upper-mid harshness. |
| **Completion Notification** | `cc0-success-soft.wav` | Restrained Apple-like two-pulse resolve replacing metallic shimmers. |
| **Line Graph Climb** | `strength-milestone-ticks.wav` | Four soft ascending acoustic/glass node ticks (`F4 -> A4 -> C5 -> F5`) tracking upward line strokes cleanly. |
| **Bar Chart / Metric Countup** | `cc0-countup-short.wav` | Discrete rhythmic data ticks that reinforce rising histogram bars & counters. |
| **Outro Reveal Transition** | `themes-air-swell.wav` | Pure aerodynamic air swell into an `88 Hz` cushioned drop — clean underneath narration. |

### Avoid (Rejected During Audition)
- **Harsh/buzzy synth chords (`transform-grow`, `chart-reveal`):** Clash harmonically with spoken voiceovers and sound artificial over clean UI curves.
- **Laser/siren pitch risers (`cc0-riser-soft`) directly before VO:** Distracting `"WEEEEO"` pitch sweep draws focus away from opening outro narration.
- **Chiptune / retro game UI sounds (`kenney maximize_*`, `confirmation_*`, `open_*`):** Sound toy-like against dark minimalist/Apple-style UI design.
- **Over-stacked transients:** Firing `toggle` + `impact` + `shimmer` within `< 0.25 s` directly over loud VO syllables sums past `0 dBFS` unless individual collision gains are trimmed (`0.23–0.28`).

### Mandatory SFX Audition Protocol
Whenever a cue is rejected or replaced:
1. Build candidates (CC0/Kenney or custom FFmpeg-synthesized WAVs) at `48 kHz` stereo normalized evenly.
2. Listen directly to every candidate WAV before putting it in the audition reel.
3. Concatenate candidates with `1.0 s` silent gaps into `out/<name>-sfx-audition.wav` + timestamped table in `out/<name>-sfx-audition.md`.
4. After selection, copy clean originals into `public/sfx/_originals/`, loudnorm-prep active WAVs to `public/sfx/`, update `config/sfx-map.json`, and log provenance in `config/audio-licenses.md`.

---

## 4. Voiceover Pacing & Zero-Overlap Rule

1. **Generate & Prep (`scripts/generate-voiceover.mjs`):** Supports ElevenLabs `eleven_v3` expression tags (`[excited]`, `[softly]`, `[pause]`), archiving raw MP3s in `public/voice/_originals/` and producing clean `-15 LUFS`, `48 kHz` WAVs in `public/voice/`.
2. **Hard Rule — Zero Voiceover Overlap:**
   - Measure exact `.wav` durations (`ffprobe`) before finalizing `launchConfig.ts`.
   - Account for `TransitionSeries` overlap frames (`Math.round(transitionSec * fps)`) when computing when `scene[i + 1]` actually begins on the global timeline.
   - Maintain **`+0.30 s` to `+0.65 s`** of clear air between the end of `VO[i]` and start of `VO[i + 1]`, and end the outro VO **`>= 0.40 s`** before `totalFrames`.
   - Record each WAV's exact `durationSec` on its `VoiceoverCue` in `launchConfig.ts` so `resolveVoiceoverClips()` supplies accurate `[startFrame, endFrame]` spans to `MusicBed`.

---

## 5. Music Ducking (`buildMusicVolumeCurve`) & Mastering Targets

`src/lib/audio.ts` generates a purely deterministic keyframe curve (`interpolate(frame, curve.frames, curve.values)`):
- **Music Start Offset:** Use `timing.musicStartSec` passed to `<Audio trimBefore={Math.round(musicStartSec * fps)} />` (in frames for `@remotion/media`).
- **Dual Ducking:**
  - **Voiceover spans (`voSpans`):** Smoothly dips music (`voAttackSec: 0.18 s` attack, `voReleaseSec: 0.28 s` release) by `musicVoDuckAmount` (`0.35–0.42`). Example: vocal-heavy tracks work well around `musicBaseVolume: 0.14` (`38%` VO duck); clean instrumental beats sit comfortably at `0.25–0.30` (`35%` VO duck).
  - **SFX transients:** Brief secondary dip (`attackSec: 0.12 s`, `releaseSec: 0.40 s`) at `musicDuckAmount` (`0.40`).
- **Smooth Ending:** `fadeIn` uses a quarter-sine ease, and `fadeOut` samples an eased power curve (`(1 - p)^1.8` across `musicFadeOutSec`, typically `2.2–2.8 s`) at intermediate keyframes so the song resolves softly without abrupt linear drop-off.

### Broadcast / Social Loudness Gate (`npm run audio-check`)
Run `npm run audio-check -- <video.mp4>` on every preview and final render:
- **Integrated loudness target:** **`-14 ± 1 LUFS`** (`-15.0` to `-13.0 LUFS`)
- **True peak ceiling:** **`<= -1.0 dBTP`**
- *Diagnostic trick:* If `True peak` exceeds `-1.0 dBTP` even though integrated loudness is near `-15 LUFS`, inspect the rendered audio with FFmpeg `astats=metadata=1:reset=1,ametadata=print:key=lavfi.astats.Overall.Peak_level` to pinpoint the exact timestamp where VO + SFX transients collided, and trim those specific collision SFX (`0.23–0.30`) rather than crushing overall VO loudness.
