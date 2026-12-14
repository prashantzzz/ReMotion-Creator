# Rendering Performance, Troubleshooting & Publishing Guide

Reference configuration: [remotion.config.ts](../remotion.config.ts), [package.json](../package.json), [src/Root.tsx](../src/Root.tsx).

---

## 1. Local GPU, Concurrency & Timeout Engineering

### Why Full-Resolution Renders Time Out Under High Concurrency
When transitioning between two screen-recording scenes (`TransitionSeries`), Remotion renders **3 simultaneous `<Video>` decoders** per headless Chromium worker (`backgroundVideo` + outgoing clip + incoming clip) plus a live **Three.js WebGL context** (`CinematicPhone`).
- Setting concurrency too high (e.g., `6` or `8` tabs on a 4-core CPU / 2 GB VRAM laptop GPU like `NVIDIA GeForce MX130` + `Intel UHD 620`) starves Mediabunny's frame extractor, causing:
  `Timeout while extracting frame at time ...sec` at `Math.max(3000, window.remotion_puppeteerTimeout - 5000)` (`25 s` under Remotion's default `30 s` timeout).
- Over a full `2127`-frame render, higher concurrency also hits thermal/CPU saturation with little real speedup compared to balanced workers.

### Production Settings in `remotion.config.ts`
```ts
Config.setChromiumOpenGlRenderer("angle");          // Hardware ANGLE WebGL backend on Windows
Config.setConcurrency(3);                           // Prevents 3-video + WebGL VRAM thrashing on full 1080p/4K-edge scenes
Config.setDelayRenderTimeoutInMilliseconds(120000); // 120s headroom for heavy transition frames
Config.setCrf(18);
Config.setPixelFormat("yuv420p");
Config.setJpegQuality(95);
```
- **Note on NVENC Hardware Encoding:** Consumer laptop GPUs such as Maxwell GM108 (`MX130`) lack an NVENC chip, and `Config.setCrf(18)` is incompatible with NVENC bitrate-mode encoding anyway — keep CPU `x264` (`Config.setCrf(18)`) for crisp UI text compression and clean compatibility across players.

---

## 2. Remotion API & Windows Gotchas

- **`@remotion/media` `<Audio>` / `<Video>` `trimBefore`:** Expects **composition frames (`fps`)**, *not* seconds (`Math.round(seconds * fps)`). Always verify Remotion v4.0.x APIs via the `remotion-docs` skill before editing.
- **Deterministic Hooks:** Keep `keyframes` arrays passed to `interpolate()` strictly monotonically increasing and memoized (`useMemo`) so `MusicBed` never reallocates curves on every frame.
- **Windows File Lock (`EPERM` on Rename):** Remotion writes to `out/<name>.<uuid>.remotion-in-progress` and renames on completion. Close any media player holding `out/launch-preview.mp4` / `out/launch-vertical.mp4` / `out/launch-landscape.mp4` open before rendering.
- **Fast Verification Without Multi-Bundle Overhead:** `scripts/check-frames.mjs` re-bundles per call when querying single frames. To inspect the whole timeline visually in `< 2 s` after `render:half`, extract a 4×4 contact sheet with FFmpeg:
  ```sh
  ffmpeg -y -i out/launch-preview.mp4 -vf "fps=16/35.45,scale=270:-2,tile=4x4" -q:v 3 out/preview-sheet.jpg
  ```

---

## 3. Export Checklist & Distribution Specs

### 1. Standard YouTube + Google Play Store Combined Video
Google Play Console accepts a **standard YouTube link** (not a `/shorts/` URL) and displays it inside a **16:9** showcase player:
- **Video file:** `out/launch-landscape.mp4` (`1920×1080`, `60 fps`, `h264`, `yuv420p`)
- **Thumbnail file:** `out/youtube-thumbnail.png` or `out/youtube-thumbnail.jpg` (`1280×720`, `< 2 MB`, bottom-right corner clear of YouTube's duration timestamp overlay)
- **Required YouTube Studio flags for Play Store:**
  - Visibility: **Public** or **Unlisted** *(never Private)*
  - Monetization / Ads: **Off** *(required by Google Play policy)*
  - Allow embedding: **On**
  - Made for kids: **No**

### 2. Vertical Short-Form Social (YouTube Shorts, Instagram Reels, TikTok)
- **Video file:** `out/launch-vertical.mp4` (`1080×1920`, `60 fps`, text inside top `180 px` / bottom `320 px` safe zones)
- **Cover image:** `out/youtube-thumbnail-vertical.png` or `out/youtube-thumbnail-vertical.jpg` (`1080×1920`, key hook & hero phones centered inside square/4:5 profile grid crop)
