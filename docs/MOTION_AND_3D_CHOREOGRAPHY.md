# Motion Design, Camera Movement & 3D Mockup Guide

Reference implementation: [src/components/CinematicPhone.tsx](../src/components/CinematicPhone.tsx), [src/components/FloatingCallout.tsx](../src/components/FloatingCallout.tsx), [src/components/OutroThemesCard.tsx](../src/components/OutroThemesCard.tsx), [src/components/YouTubeThumbnail.tsx](../src/components/YouTubeThumbnail.tsx).

---

## 1. 3D Phone Hardware & Camera Rig (`CinematicPhone.tsx`)

### Telephoto Optical Geometry
- **Camera:** `fov: 28`, `position: [0, 0, 13.0]`, `near: 0.1`, `far: 100`.
  - Why `fov: 28` instead of `45+`: wide lenses exaggerate foreshortening and warp UI corners when the device swings `±25°`. A `28°` telephoto FOV preserves crisp geometric lines while keeping unmistakable 3D chassis depth.
- **Framing Scales & Placement:**
  - **Vertical (`1080×1920`):** `baseScale = 0.67`, `worldX = 0`, `worldY = -0.44` (reserves upper safe band for captions and bottom safe band for social/navigation chrome).
  - **Landscape (`1920×1080`):** `baseScale = 0.90`, `worldX = 2.95`, `worldY = -0.02` (anchors device cleanly in the right 55% while captions & callouts occupy the left editorial column).

### Hardware Construction & Specular Polish
- **Chassis:** `ExtrudeGeometry` with `bevelEnabled: true`, `bevelSegments: 4`, titanium-slate PBR material (`#52635a`, `metalness: 0.86`, `roughness: 0.24`), machined side buttons (`#8b9d93`, `metalness: 0.88`, `roughness: 0.18`).
- **Rear Panel Integrity:** Matte dark rear glass (`#0e1512`) + extruded camera island + triple cylinder lenses so yaw angles (`|rotateY| > 0.35 rad`) read as solid industrial hardware instead of a flat card.
- **Dynamic Glass Sheen:** Diagonal softbox gradient rendered onto an `OffscreenCanvas(512, 512)` `CanvasTexture` sitting slightly in front of the screen (`thickness + 0.031`). Its UV horizontal offset tracks `rotateY` (`[-0.8, 0.8] -> [-0.22, 0.22]`), creating a subtle real-glass light sweep across every camera turn.
- **Display Clarity:** `MeshBasicMaterial` with `toneMapped: false` and `SRGBColorSpace` on the live `<Video onVideoFrame>` `CanvasTexture` so app UI colors stay 100% accurate and never wash out under studio lights.

### Studio 6-Light Rig
| Light | Role | Parameters |
| --- | --- | --- |
| `ambientLight` | Base fill | `intensity: 0.74` |
| Front-left Key `directionalLight` | Primary metallic bevel highlights | `intensity: 2.9`, `position: [-4.5, 6, 9]`, `#ffffff` |
| Back-right Emerald Rim `directionalLight` | Brand silhouette separation | `intensity: 3.8`, `position: [5.5, 2.5, -3.5]`, `#35D69A` |
| Back-left Cool Edge `directionalLight` | Titanium chassis outline | `intensity: 2.2`, `position: [-6.0, 1.5, -2.0]`, `#c4dfd2` |
| Top-left Specular `pointLight` | Corner bevel sparkle | `#b8f5dc`, `intensity: 4.6`, `position: [-4.5, 4.5, -2.5]` |
| Mid-right Emerald Glow `pointLight` | Screen-edge bounce light | `#35D69A`, `intensity: 5.4`, `position: [4, 0.5, 4.5]` |

---

## 2. Six Choreographed Camera Motion Presets (`computeMotionPose`)

Combine an organic spring entry (`durationInFrames: 0.95 * fps`, `damping: 20, stiffness: 86, mass: 1.15`) with normalized cubic curves (`Easing.inOut(Easing.cubic)`) and subtle dual-frequency micro-breathing (`sin(frame / (fps * 1.7)) * 0.035` translation, `sin(frame / (fps * 1.9)) * 0.015` yaw) so the phone never feels frozen:

| Preset | Motion Signature | Best Used For |
| --- | --- | --- |
| **`arrival`** | Dramatic `-47°` (`-0.82 rad`) swing-in from left profile into hero pose + gentle forward settle | Scene 1 product entrance right after brand intro |
| **`push-in`** | Zooms forward (`scale -> 1.13`, `offsetZ -> 0.45`) onto target action (`0..0.58`), then springs cleanly back (`0.62`) as modal/result appears | Logging actions, button taps, modal/timer triggers |
| **`orbit`** | Sweeping left-to-right arc (`-30° -> +24° -> +8°`) with shallow pitch shift | 3D showcases, model viewers, workout demos |
| **`reverse-orbit`** | Low-angle tilt-up (`+16°` pitch) sweeping right-to-left (`+28° -> -19°`) | Visual data cards, muscle heatmaps, dashboards |
| **`tab-sweep`** | Multi-beat rhythmic yaw (`+21° -> -19° -> +14° -> -2°`) synced to sequential tab switches | Multi-tab analytics (`Body -> Records -> Strength -> Volume`) |
| **`hero-pop`** | Crisp drop-in with rapid forward punch (`scale 0.86 -> 1.05`) + steady hold | Celebratory summary cards, achievements, shareable screens |

**Short Clip Pacing Trick:** If a critical proof clip is shorter than the narration/reading minimum (`>= 3.0 s`), set `playbackRate` (`e.g. 0.49`) in `launchConfig.ts`. `PhoneScene` preserves full `videoDurationInFrames = maxSourceFrames` when `playbackRate < 1` so animations stretch smoothly at 60 fps without freezing early.

---

## 3. Scene Transitions & Anti-Flicker Rules

- **Directional Whip-Pans (`src/components/remocn/whip-pan`):** Alternate `whip-left`, `whip-right`, and `whip-up` (`transitionSec: 0.38–0.44 s`) with `linearTiming` to create kinetic energy without dizzying repetition.
- **`push-through` (`src/components/remocn/push-through`):** Use sparingly (`0.58–0.60 s`) for major macro transitions (Intro -> App Showcase, or Showcase -> Outro).
  - *Caution:* Avoid overlapping long `push-through` zooms with staggered card entrances starting at `< 0.2 s` if clean crisp edges matter on the first card; otherwise crisp cut or fast whip keeps card edges tack-sharp.
- **Remocn Patch Note:** `src/lib/remocn/glide.ts` contains a required patch ensuring valid 6-value SVG/CSS `matrix(...)` strings — do not replace it with an unpatched upstream copy.

---

## 4. Floating Callouts, Safe Zones & Outro Showcases

- **Glassmorphic Feature Callouts (`FloatingCallout.tsx`):**
  - Sized generously (`width: 560` vertical, `460` landscape) with `64×64` accent-gradient icon badges (`lucide-react` icons at `size: 34, strokeWidth: 2.6`), crisp border highlights (`1px solid rgba(53, 214, 154, 0.35)`), and spring entry (`damping: 17, stiffness: 145`).
  - Alternate `side: "left" | "right"` across consecutive scenes, anchored over empty lower/side phone whitespace so active UI buttons remain uncovered.
- **Vertical Safe Zones (`1080×1920`):**
  - Top caption band: leave `~180 px` headroom cleanly above UI cards on social feeds.
  - Bottom clearance: keep headlines/badges clear of the bottom `~320 px` (`Shorts`/`Reels` captions & buttons).
- **Stacked Fanned Outro (`OutroThemesCard.tsx`):**
  - Replace static logo end-cards with multi-screen or multi-theme value proofs: 4 fanned 3D UI cards (`rotZ: -10° -> -4° -> +3° -> +9°`, `rotY: +16° -> +10° -> -6° -> -12°`) revealing sequentially (`0.18 s`, `0.45 s`, `0.72 s`, `0.99 s`), color-coded label pills, concise closing hook, and an authentic store download badge (`get-it-on-google-play-badge.png`).
- **Thumbnails (`YouTubeThumbnail.tsx`):**
  - Maintain both **1280×720** (standard YouTube + Google Play 16:9 poster; keep bottom-right corner clear for YouTube's duration badge) and **1080×1920** (Shorts/Reels cover), built from real UI screenshots (`thumb-*.jpg`) + 2–3 word bold contrast headline (`92–106 px`) + max 3 pill chips.

---

## 5. Dark Studio Background Grading

Stock motion loops are often too bright or low-contrast for crisp overlaid typography. Pre-grade any raw background loop offline into `public/bg/` via FFmpeg:
- Darken exposure / raise contrast so the studio field hovers around `#040B07–#0A1F15`.
- Build a forward + reversed ping-pong seamless loop at exact `FPS` (`60/1`) so `<Video loop />` never stutters at loop boundaries.
- Layer subtle directional radial accent glows (`accent` at 12% opacity) and an edge vignette (`rgba(0,0,0,0.72)`) in `LaunchComposition.tsx`.
