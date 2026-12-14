# Public Media & SFX Analysis (Reference for AI Models)

All files below live in `F:\Prashant_coder\NoCodeApps\RemotionSetup\public\` and have been audited for visual/acoustic quality, sync transients (`peakAtSec`), and launch-video suitability.

---

## 1. Sound Effects (`public/sfx/`)

### Approved Apple/Linear-Style Production Palette (CC0 1.0)

| File | Duration | `peakAtSec` | Acoustic Character & Spectral Profile | Recommended Use | Avoid For |
| --- | --- | --- | --- | --- | --- |
| `sfx/cc0-whoosh-soft.wav` | 0.54 s | `0.229` | Warm, dark-airy filtered breath (`centroid ~1.36 kHz`), zero harsh high-end whistle, smooth stereo width. | Primary 3D phone transitions, camera glides, and smooth scene cuts. | Fast tiny badge flicks (use `cc0-whoosh-fast.wav`). |
| `sfx/cc0-whoosh-medium.wav` | 0.52 s | `0.209` | Balanced airy sweep (`centroid ~1.89 kHz`) with a clear midrange crest and clean decay. | Energetic 3D orbit/flip transitions where the phone rotates across the frame. | Quiet background movements. |
| `sfx/cc0-whoosh-fast.wav` | 0.25 s | `0.099` | Quick, weightless puff of air (`0.25 s`), soft edge. | Fast kinetic typography entrances, floating UI card pop-outs, or quick camera snaps. | Full-scene transitions. |
| `sfx/cc0-pop-in.wav` | 0.04 s | `0.010` | Micro round pop (`40 ms`), subtle and dry, no cartoonish pitch slide. | Kinetic caption reveals, floating glass callout badges appearing. | Heavy impacts. |
| `sfx/cc0-tap-soft.wav` | 0.02 s | `0.009` | Ultra-short (`16 ms`) fingertip-on-glass tick, dry and natural. | Touchscreen taps (tapping "Start Lower A", checking off a set, switching tabs). | Loud mechanical button slams. |
| `sfx/cc0-impact-soft.wav` | 0.21 s | `0.013` | Soft padded thud (`210 ms`), warm low-mid body without boomy sub tail. | 3D phone settling into hero pose after an arrival or push-in, floating card locking in. | High-pitched UI clicks. |
| `sfx/cc0-boom-soft.wav` | 1.02 s | `0.031` | Warm, deep hall boom (`1.02 s`) with controlled low-end roll-off. | Opening brand reveal (`0.1 s`) and final logo lockup landing. | Frequent mid-scene UI actions (too heavy). |
| `sfx/cc0-riser-soft.wav` | 1.19 s | `0.982` | 1-second airy swell that peaks right at `0.982 s` (`meets: arrival`). | Pre-outro build leading into the final NextRep logo card, or pre-hook reveal. | Short cuts under 0.8 s. |
| `sfx/cc0-chart-reveal.wav` | 0.83 s | `0.020` | Clean rising data-Sweep texture (`0.83 s`), modern SaaS analytics feel. | Progress charts building (`Strength` 1RM curve, `Volume` bar chart growing). | Generic text transitions. |
| `sfx/cc0-shimmer-soft.wav` | 1.13 s | `0.011` | Gentle glassy harmonic glints (`1.13 s`, C-major pentatonic), airy and premium. | Highlighting a completed workout set, muscle heatmap reveal, or PR badge. | Error or mechanical states. |
| `sfx/cc0-sting-minimal.wav` | 1.26 s | `0.100` | Understated two-note rising kalimba/glass chord (`1.26 s`), clean tail. | Outro brand sign-off (`NextRep — Your next rep starts now`). | Busy mid-video transitions. |
| `sfx/cc0-sting-bright.wav` | 1.53 s | `0.139` | Bright glassy glints resolving into a bell chord (`1.53 s`). | Alternative high-energy outro or intro brand signature. | Over speech or dense UI clicks. |

### Kenney UI Pack Conversions (`public/sfx/kenney-*.wav`, CC0 1.0)

| File | Duration | `peakAtSec` | Acoustic Character | Recommended Use |
| --- | --- | --- | --- | --- |
| `sfx/kenney-click-002.wav` | 0.05 s | `0.008` | Crisp, tactile micro-switch click. | Tab switches (`Animation` -> `Muscles`, `Body` -> `Records` -> `Strength` -> `Volume`). |
| `sfx/kenney-toggle-001.wav` | 0.07 s | `0.012` | Clean two-part toggle snap. | Set completion checkmark toggle in `03-workout-log-set.mp4`. |
| `sfx/kenney-glass-004.wav` | 0.18 s | `0.010` | Short crystalline glass ping. | Subtle metric highlight or badge accent. |
| `sfx/kenney-confirmation-001.wav` | 0.28 s | `0.015` | Upbeat game/app confirmation tone. | Use sparingly; more arcade-like than `cc0-shimmer-soft.wav`. |

### Legacy FFmpeg-Synthesized Placeholders (DO NOT USE in final renders)

- `sfx/whoosh-soft.wav`, `sfx/tap-crisp.wav`, `sfx/pop.wav`, `sfx/chime-gentle.wav`, `sfx/riser-short.wav` (and `public/sfx/_originals/*`): Basic `lavfi` pink-noise and sine-wave placeholders generated during workspace setup. They sound artificial/robotic. Kept on disk per non-deletion rules, but replaced in `config/sfx-map.json` by the CC0 palette above.

---

## 2. Normalized App Screen Recordings (`public/clips/`)

All clips are normalized to **60 fps CFR H.264 (`1080×2340`, SAR 1:1, yuv420p, no audio)**.

| File | Duration | Visual Content & Key Action Timestamps | Recommended Trim & 3D Camera Choreography |
| --- | --- | --- | --- |
| `clips/01-nextrep-open.mp4` | 3.20 s | `0.0–1.4 s`: Android OS launcher icon tap. `1.4–3.2 s`: NextRep Home dashboard loads. | **Omit from main scenes** (OS launcher breaks immersion; `02-home-nextmove.mp4` has the clean Home scroll). |
| `clips/02-home-nextmove.mp4` | 5.93 s | Starts on Home (`Evening, Alex`, `Completed Today: Lower A`). Scrolls smoothly at `0.8–2.1 s` to reveal `Quick Summary (10 workouts, 37k volume, 150 sets)`, `Continue Training`, and `Your Next Move: Lower A is primed for growth` with `Start Lower A ->` CTA button. | Trim `0.0–4.8 s`. Start tilted in 3D, dolly in as the scroll lands on `Your Next Move`, pop out a floating glass highlight card. |
| `clips/03-workout-log-set.mp4` | 4.88 s | Active workout (`Lower A`, Squat `85 kg × 8`). At `~1.05 s`, Set 2 is checked off (`tap` + `toggle`), immediately triggering the `Rest & Recovery (2:01 remaining)` modal overlay at `1.25–4.88 s`. | Trim `0.0–4.88 s`. Push in toward the Squat card at `0.0–1.1 s`, fire `tap` + `shimmer` at `1.08 s` when the rest timer modal blooms, then ease into a 3D hero angle. |
| `clips/04-exercise-visualozer.mp4` | 7.33 s | `0.0–1.7 s`: Exercise list search. `1.8–4.1 s`: `Squat` 3D character animation loop. `4.15 s`: Tap switches pill from `Animation` to `Muscles` anatomical diagram (`4.2–6.4 s`). | Trim `1.8–6.4 s` (skips list navigation, starts directly on the 3D Squat animation). Orbit smoothly from left to right; fire `tap` at scene-local `2.35 s` when `Muscles` is selected. |
| `clips/05-progress-body.mp4` | 6.25 s | `Progress` screen -> `Body` tab showing Front/Back `Muscle Heatmap (96 logged)` and `Quadriceps: Well Trained (247 sets, 72,530 kg)`. Smooth vertical scroll around `0.4–5.0 s`. | Trim `0.4–5.0 s`. Dramatic low-angle 3D tilt-up + reverse orbit so the Front/Back body heatmap looks dimensional. |
| `clips/06-progress-other-tabs.mp4` | 6.27 s | `Progress` screen cycling through tabs: `Body` -> `Records` (`~0.8 s`, PR cards) -> `Strength` (`~2.4 s`, Bench Press `85.5 kg` 1RM line chart draws in) -> `Volume` (`~4.1 s`, `185.1k` total & green `Volume Trend` bar chart animates up, `Volume by Muscle` donut chart `287.2k`). | Trim `0.0–6.267 s`. Dynamic 3D sweep across the tabs; trigger `tap` on tab switches (`0.8 s`, `2.35 s`, `4.05 s`) and `chart` reveal sound as the Strength and Volume graphs animate. |

---

## 3. Brand Assets & Music (`public/`)

- `public/nextrep-mark.png`: High-contrast metallic silver-and-orange `N` hexagon emblem with upward arrow on black background. Use for 3D intro/outro hero mark.
- `public/music/launch-bed.mp3`: 30.0 s silent placeholder (`-inf LUFS`). Keep `musicFile: null` unless replaced by a real music track.
