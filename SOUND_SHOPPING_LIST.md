# Sound shopping list

Everything here is optional except the music bed. The project already has
working locally synthesized SFX, so it renders today. Supply replacements only
if you want a more bespoke sound.

## 1. Music bed — required for a real render

- **File:** `public/music/launch-bed.mp3` (replace the silent placeholder).
- **Length:** 30–45 s is plenty; it loops.
- **Style:** warm, minimal, optimistic; no vocals or strong melody that fights
  the captions. A soft pulse or light percussion works well for app demos.
- **Format:** MP3 or WAV, 44.1/48 kHz. Stereo preferred.
- **Mix:** it is played at `musicBaseVolume: 0.2` and ducked automatically, so
  supply a normal-level master, not a pre-ducked one.
- **License:** CC0, Pixabay Content License, Mixkit License or Kenney (CC0).
  No CC BY-NC. Log the source and license in `config/audio-licenses.md`.

## 2. UI / transition SFX — optional replacements

Drop files into `public/sfx/`, then update `config/sfx-map.json` with the new
filename, `peakAtSec` (where the transient sits in the file) and volume.

| Event | Current file | Want |
| --- | --- | --- |
| Transition | `whoosh-soft.wav` | Soft airy whoosh, 0.5–1 s, no pitchy tail |
| Caption reveal | `pop.wav` | Tiny round pop, under 0.2 s |
| UI tap | `tap-crisp.wav` | Crisp tap/click, under 0.15 s |
| Success / outro | `chime-gentle.wav` | Gentle two- or three-note chime, 1–2 s |
| Build-up | `riser-short.wav` | Short tonal riser, ~1 s |

Avoid loud impacts, harsh glitches and long reverb tails: the music bed sits
under every hit. Mono 48 kHz WAV is ideal; `npm run sfx-prep` trims silence and
normalizes to -18 LUFS while keeping originals in `public/sfx/_originals/`.

## 3. Optional voiceover

If the video will have narration, record/provide a clean 48 kHz mono or stereo
WAV. It is not wired into the composition yet; it needs its own `Audio` layer
and a timing pass against the final scene durations.

## 4. Already available locally

`src/kenny_sfx/Audio/` contains a Kenney UI sound pack (CC0). It is preserved
but not used by default because Remotion only serves `public/`. To use a sound,
copy the chosen `.ogg` into `public/sfx/`, convert to WAV if preferred, and log
it. Do not delete or overwrite the original pack.

## 5. License checklist

- Keep the source URL, author and license text/screenshot with each file.
- Add one row per file to `config/audio-licenses.md`.
- Reject anything that forbids commercial use or needs attribution you cannot
  provide.
