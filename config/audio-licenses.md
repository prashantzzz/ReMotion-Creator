# Audio licenses

Every commercial file must be cleared before it goes into a render. Allowed:
**CC0**, **Pixabay Content License**, **Mixkit License**, **Kenney (CC0)**.
**Reject CC BY-NC** and any license that forbids commercial use.

## Current production files (active in `config/sfx-map.json`)

Originals are preserved untouched in `public/sfx/_originals/`; active files in `public/sfx/` are 48 kHz loudnorm-prepped copies.

| File | Source | License | Notes |
| --- | --- | --- | --- |
| `public/sfx/cc0-whoosh-soft.wav` | `https://raw.githubusercontent.com/wyzowl/sfx-kit/main/sounds/whooshes/whoosh-medium-soft.wav` | CC0 1.0 Universal | Stereo preserved |
| `public/sfx/cc0-whoosh-medium.wav` | `https://raw.githubusercontent.com/wyzowl/sfx-kit/main/sounds/whooshes/whoosh-medium-medium.wav` | CC0 1.0 Universal | Stereo preserved |
| `public/sfx/cc0-whoosh-fast.wav` | `https://raw.githubusercontent.com/wyzowl/sfx-kit/main/sounds/whooshes/whoosh-fast-soft.wav` | CC0 1.0 Universal | Stereo preserved |
| `public/sfx/cc0-tap-soft.wav` | `https://raw.githubusercontent.com/wyzowl/sfx-kit/main/sounds/interface/click-tap-soft.wav` | CC0 1.0 Universal | UI touch tap |
| `public/sfx/cc0-pop-in.wav` | `https://raw.githubusercontent.com/wyzowl/sfx-kit/main/sounds/pops/pop-small-in.wav` | CC0 1.0 Universal | Caption pop |
| `public/sfx/cc0-impact-deep.wav` | `https://raw.githubusercontent.com/wyzowl/sfx-kit/main/sounds/impacts/impact-deep-soft.wav` | CC0 1.0 Universal | Replaces `cc0-impact-soft.wav` |
| `public/sfx/cc0-boom-soft.wav` | `https://raw.githubusercontent.com/wyzowl/sfx-kit/main/sounds/booms-and-bass/boom-hit-soft.wav` | CC0 1.0 Universal | Intro / outro lockup |
| `public/sfx/cc0-riser-soft.wav` | `https://raw.githubusercontent.com/wyzowl/sfx-kit/main/sounds/risers-and-fallers/riser-1s-soft.wav` | CC0 1.0 Universal | Pre-outro riser |
| `public/sfx/strength-milestone-ticks.wav` | Synthesized locally via FFmpeg (`1b-milestone-ticks`) | Original work (this repo) | Strength 1RM climb ticks (replaces `cc0-transform-grow.wav`) |
| `public/sfx/themes-air-swell.wav` | Synthesized locally via FFmpeg (`2a-air-swell`) | Original work (this repo) | Themes outro air swell transition (replaces `cc0-riser-soft.wav` + `whoosh` overlap) |
| `public/sfx/cc0-countup-short.wav` | `https://raw.githubusercontent.com/wyzowl/sfx-kit/main/sounds/data/data-countup-short.wav` | CC0 1.0 Universal | Volume trend bar chart reveal |
| `public/sfx/cc0-success-soft.wav` | `https://raw.githubusercontent.com/wyzowl/sfx-kit/main/sounds/notifications/notification-success-soft.wav` | CC0 1.0 Universal | Replaces `cc0-shimmer-soft.wav` |
| `public/sfx/cc0-sting-minimal.wav` | `https://raw.githubusercontent.com/wyzowl/sfx-kit/main/sounds/logo-stings/sting-minimal-short.wav` | CC0 1.0 Universal | Outro resolution sting |
| `public/sfx/cc0-sting-bright.wav` | `https://raw.githubusercontent.com/wyzowl/sfx-kit/main/sounds/logo-stings/sting-bright-short.wav` | CC0 1.0 Universal | Alternate bright sting |
| `public/sfx/kenney-click-002.wav` | `src/kenny_sfx/Audio/click_002.ogg` (Kenney UI Audio) | CC0 1.0 Universal | Tab switch click |
| `public/sfx/kenney-toggle-001.wav` | `src/kenny_sfx/Audio/toggle_001.ogg` (Kenney UI Audio) | CC0 1.0 Universal | Workout set completion toggle |
| `public/sfx/kenney-glass-004.wav` | `src/kenny_sfx/Audio/glass_004.ogg` (Kenney UI Audio) | CC0 1.0 Universal | Heatmap badge ping |
| `public/sfx/kenney-confirmation-001.wav` | `src/kenny_sfx/Audio/confirmation_001.ogg` (Kenney UI Audio) | CC0 1.0 Universal | Standby confirmation tone |

## Legacy & placeholder files (kept on disk, unused in active `sfx-map.json`)

| File | Source | License | Notes |
| --- | --- | --- | --- |
| `public/sfx/whoosh-soft.wav` | Synthesized locally by `scripts/generate-sfx.mjs` | Original work (this repo) | Unused placeholder |
| `public/sfx/tap-crisp.wav` | Synthesized locally by `scripts/generate-sfx.mjs` | Original work (this repo) | Unused placeholder |
| `public/sfx/pop.wav` | Synthesized locally by `scripts/generate-sfx.mjs` | Original work (this repo) | Unused placeholder |
| `public/sfx/chime-gentle.wav` | Synthesized locally by `scripts/generate-sfx.mjs` | Original work (this repo) | Unused placeholder |
| `public/sfx/riser-short.wav` | Synthesized locally by `scripts/generate-sfx.mjs` | Original work (this repo) | Unused placeholder |
| `public/sfx/cc0-transform-grow.wav` | `https://raw.githubusercontent.com/wyzowl/sfx-kit/main/sounds/shape-changes/transform-grow.wav` | CC0 1.0 Universal | Unused (replaced by `strength-milestone-ticks.wav` + `cc0-countup-short.wav`) |
| `public/music/Cool Motivating Background Music for Sports & Workout Videos.mp3` | User-supplied background music track | User-supplied | Active from `0:09` at `30%` base volume with VO/SFX ducking and smooth `2.6 s` fade-out |
| `public/music/Fabulous - C.U.T..mp3` | User-supplied background music track | User-supplied | Kept on disk, currently unused |
| `public/music/launch-bed.mp3` | Generated silence placeholder | No third-party rights | Unused placeholder |
