import { interpolate } from "remotion";

export type SfxEventName =
  | "whoosh"
  | "whoosh-medium"
  | "whoosh-fast"
  | "tap"
  | "click"
  | "toggle"
  | "pop"
  | "impact"
  | "boom"
  | "riser"
  | "chart"
  | "countup"
  | "shimmer"
  | "glass"
  | "sting"
  | "chime"
  | "themes-transition";

export type ResolvedSfxEvent = {
  event: SfxEventName;
  /** Composition frame at which the sound's transient should land. */
  peakFrame: number;
};

export type VoiceSpan = {
  startFrame: number;
  endFrame: number;
};

export type MusicDuckingOptions = {
  durationInFrames: number;
  fps: number;
  /** Composition frames at which SFX transients land. */
  sfxFrames: number[];
  /** Active voiceover spans to duck music cleanly beneath speech. */
  voSpans?: VoiceSpan[];
  baseVolume?: number;
  /** 0 = no ducking, 1 = silence the music while a hit lands. */
  duckAmount?: number;
  /** 0 = no VO ducking, 1 = silence the music while VO speaks. */
  voDuckAmount?: number;
  attackSec?: number;
  releaseSec?: number;
  voAttackSec?: number;
  voReleaseSec?: number;
  fadeInSec?: number;
  fadeOutSec?: number;
};

export type VolumeCurve = {
  frames: number[];
  values: number[];
};

/**
 * Builds a numeric music volume curve as keyframes. Feed it to interpolate():
 *
 *   const volume = interpolate(frame, curve.frames, curve.values, {
 *     extrapolateLeft: "clamp",
 *     extrapolateRight: "clamp",
 *   });
 *
 * No volume callbacks are used, so the curve stays deterministic and easy to
 * inspect in Studio.
 */
export const buildMusicVolumeCurve = ({
  durationInFrames,
  fps,
  sfxFrames,
  voSpans = [],
  baseVolume = 0.2,
  duckAmount = 0.55,
  voDuckAmount = 0.38,
  attackSec = 0.12,
  releaseSec = 0.4,
  voAttackSec = 0.18,
  voReleaseSec = 0.28,
  fadeInSec = 0.9,
  fadeOutSec = 1.4,
}: MusicDuckingOptions): VolumeCurve => {
  const duration = Math.max(1, Math.round(durationInFrames));
  const fadeInEnd = Math.min(
    Math.round(fadeInSec * fps),
    Math.floor(duration * 0.4),
  );
  const fadeOutStart = Math.max(
    duration - Math.round(fadeOutSec * fps),
    fadeInEnd + 1,
    Math.floor(duration * 0.6),
  );
  const attack = Math.max(1, Math.round(attackSec * fps));
  const release = Math.max(1, Math.round(releaseSec * fps));
  const voAttack = Math.max(1, Math.round(voAttackSec * fps));
  const voRelease = Math.max(1, Math.round(voReleaseSec * fps));

  const peaks = sfxFrames
    .map((frame) => Math.round(frame))
    .filter((frame) => frame >= 0 && frame <= duration);

  const normalizedVo = voSpans
    .map((s) => ({
      start: Math.max(0, Math.round(s.startFrame)),
      end: Math.min(duration, Math.round(s.endFrame)),
    }))
    .filter((s) => s.end > s.start);

  const fadeAt = (frame: number) => {
    if (frame <= 0) return 0;
    if (frame >= duration) return 0;
    if (frame < fadeInEnd && fadeInEnd > 0) {
      const p = frame / fadeInEnd;
      return Math.sin((p * Math.PI) / 2);
    }
    if (frame > fadeOutStart && duration > fadeOutStart) {
      const p = (frame - fadeOutStart) / (duration - fadeOutStart);
      return Math.pow(Math.max(0, 1 - p), 1.8);
    }
    return 1;
  };

  const envelopeAt = (frame: number) => {
    const fade = fadeAt(frame);

    let sfxDuck = 0;
    for (const peak of peaks) {
      const shape = interpolate(
        frame,
        [peak - attack, peak, peak + release],
        [0, 1, 0],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
      );
      sfxDuck = Math.max(sfxDuck, shape);
    }

    let voDuck = 0;
    for (const span of normalizedVo) {
      const shape = interpolate(
        frame,
        [
          span.start - voAttack,
          span.start,
          span.end,
          span.end + voRelease,
        ],
        [0, 1, 1, 0],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
      );
      voDuck = Math.max(voDuck, shape);
    }

    const totalDuck = Math.min(
      0.92,
      Math.max(duckAmount * sfxDuck, voDuckAmount * voDuck),
    );
    return baseVolume * fade * (1 - totalDuck);
  };

  const keyFrames = new Set<number>([0, fadeInEnd, fadeOutStart, duration]);
  // Sample curved fade-in and fade-out at intermediate points for smooth linear interpolation.
  for (const frac of [0.25, 0.5, 0.75]) {
    if (fadeInEnd > 0) {
      keyFrames.add(Math.round(fadeInEnd * frac));
    }
    if (duration > fadeOutStart) {
      keyFrames.add(
        Math.round(fadeOutStart + (duration - fadeOutStart) * frac),
      );
    }
  }
  for (const peak of peaks) {
    keyFrames.add(Math.max(0, peak - attack));
    keyFrames.add(peak);
    keyFrames.add(Math.min(duration, peak + release));
  }
  for (const span of normalizedVo) {
    keyFrames.add(Math.max(0, span.start - voAttack));
    keyFrames.add(span.start);
    keyFrames.add(span.end);
    keyFrames.add(Math.min(duration, span.end + voRelease));
  }

  const frames = [...keyFrames].sort((a, b) => a - b);
  return {
    frames,
    values: frames.map(envelopeAt),
  };
};

/**
 * Converts a desired transient frame into the frame at which the audio file
 * must start, given where its peak sits inside the file.
 */
export const getSfxStartFrame = (
  peakFrame: number,
  peakAtSec: number,
  fps: number,
) => Math.max(0, peakFrame - Math.round(peakAtSec * fps));
