import { useMemo, type CSSProperties, type ReactNode } from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  linearTiming,
  springTiming,
  TransitionSeries,
  type TransitionPresentation,
} from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import { Audio, Video } from "@remotion/media";
import { Backdrop } from "@/components/remocn/backdrop";
import { whipPan } from "@/components/remocn/whip-pan";
import { pushThrough } from "@/components/remocn/push-through";
import { CinematicPhone } from "@/components/CinematicPhone";
import { FloatingCallout } from "@/components/FloatingCallout";
import { FontProvider } from "@/components/FontProvider";
import { KineticCaption } from "@/components/KineticCaption";
import { OutroThemesCard } from "@/components/OutroThemesCard";
import {
  getCaptionRevealSec,
  getTimeline,
  launchConfig,
  resolveSfxEvents,
  resolveVoiceoverClips,
  secondsToFrames,
  type Orientation,
  type ResolvedVoiceoverClip,
  type TimelineScene,
  type TransitionType,
} from "@/config/launchConfig";
import {
  buildMusicVolumeCurve,
  type ResolvedSfxEvent,
  type SfxEventName,
} from "@/lib/audio";
import sfxMapJson from "../../config/sfx-map.json";

export type LaunchCompositionProps = {
  orientation: Orientation;
};

type SfxDefinition = {
  file: string;
  peakAtSec: number;
  volume: number;
};

const sfxMap = sfxMapJson as Record<SfxEventName, SfxDefinition>;

type AnyTransitionPresentation = TransitionPresentation<
  Record<string, unknown>
>;

const getTransitionPresentation = (
  type: TransitionType,
): AnyTransitionPresentation => {
  switch (type) {
    case "whip-left":
      return whipPan({ direction: "left", blur: 20 }) as AnyTransitionPresentation;
    case "whip-right":
      return whipPan({ direction: "right", blur: 20 }) as AnyTransitionPresentation;
    case "whip-up":
      return whipPan({ direction: "up", blur: 18 }) as AnyTransitionPresentation;
    case "push-through":
      return pushThrough({ zoom: 2.2, blur: 12 }) as AnyTransitionPresentation;
    case "slide-left":
      return slide({ direction: "from-right" }) as AnyTransitionPresentation;
    case "wipe-left":
      return wipe({ direction: "from-right" }) as AnyTransitionPresentation;
    case "none":
    case "fade":
    default:
      return fade() as AnyTransitionPresentation;
  }
};

const getTransitionTiming = (type: TransitionType, durationInFrames: number) => {
  if (
    type === "whip-left" ||
    type === "whip-right" ||
    type === "whip-up" ||
    type === "push-through"
  ) {
    return linearTiming({ durationInFrames });
  }
  return springTiming({
    durationInFrames,
    durationRestThreshold: 0.001,
    config: { damping: 200, stiffness: 120, mass: 0.9 },
  });
};

const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { accent, highlight, background } = launchConfig.brand.colors;
  const driftX = Math.sin(frame / (fps * 3)) * 8;
  const driftY = Math.cos(frame / (fps * 4)) * 5;

  return (
    <>
      <Backdrop
        fill={{
          type: "gradient",
          value: `linear-gradient(165deg, #020504 0%, ${background} 50%, #010302 100%)`,
        }}
      />
      {launchConfig.backgroundVideo ? (
        <AbsoluteFill style={{ opacity: 0.92 }}>
          <Video
            src={staticFile(launchConfig.backgroundVideo)}
            loop
            muted
            objectFit="cover"
            style={{ width: "100%", height: "100%", display: "block" }}
          />
        </AbsoluteFill>
      ) : null}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at ${54 + driftX}% ${54 + driftY}%, ${accent}1F 0%, transparent 48%), radial-gradient(ellipse at 18% 80%, ${highlight}14 0%, transparent 36%)`,
          pointerEvents: "none",
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 48%, transparent 38%, rgba(0, 0, 0, 0.72) 100%)",
          pointerEvents: "none",
        }}
      />
    </>
  );
};

const AppMark: React.FC<{ size: number }> = ({ size }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({
    frame,
    fps,
    durationInFrames: Math.round(0.65 * fps),
    durationRestThreshold: 0.001,
    config: { damping: 22, stiffness: 130, mass: 0.85 },
  });

  return (
    <div
      style={{
        position: "relative",
        width: size,
        height: size,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: -Math.round(size * 0.25),
          borderRadius: "999px",
          background: `radial-gradient(circle, ${launchConfig.brand.colors.accent}33 0%, transparent 66%)`,
          opacity: enter,
          pointerEvents: "none",
        }}
      />
      <Img
        src={staticFile("nextrep-mark.png")}
        width={size}
        height={size}
        style={{
          width: size,
          height: size,
          objectFit: "contain",
          transform: `perspective(900px) rotateY(${interpolate(enter, [0, 0.74, 1], [-38, 8, 0])}deg) scale(${interpolate(enter, [0, 1], [0.82, 1])})`,
          opacity: enter,
          filter: "drop-shadow(0 20px 38px rgba(0,0,0,0.52))",
        }}
      />
    </div>
  );
};

const Reveal: React.FC<{
  fromSec: number;
  distance?: number;
  children: ReactNode;
  style?: CSSProperties;
}> = ({ fromSec, distance = 16, children, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = spring({
    frame: frame - Math.round(fromSec * fps),
    fps,
    durationInFrames: Math.round(0.5 * fps),
    durationRestThreshold: 0.001,
    config: { damping: 200, stiffness: 120, mass: 0.88 },
  });

  return (
    <div
      style={{
        ...style,
        opacity: progress,
        transform: `translateY(${interpolate(progress, [0, 1], [distance, 0])}px)`,
      }}
    >
      {children}
    </div>
  );
};

const IntroCard: React.FC<{ orientation: Orientation }> = ({ orientation }) => {
  const { height } = useVideoConfig();
  const vertical = orientation === "vertical";
  const { text, muted, accent, body, heading } = {
    ...launchConfig.brand.colors,
    body: launchConfig.brand.fonts.body,
    heading: launchConfig.brand.fonts.heading,
  };
  const logoSize = vertical ? 240 : 186;
  const markTop = Math.round(height * (vertical ? 0.34 : 0.27));
  const eyebrowTop = markTop + logoSize + (vertical ? 14 : 10);
  const headlineTop = eyebrowTop + (vertical ? 116 : 92);
  const subTop = headlineTop + (vertical ? 78 : 62);

  return (
    <AbsoluteFill style={{ backgroundColor: "rgba(2, 5, 4, 0.46)" }}>
      <Sequence from={secondsToFrames(0.05)}>
        <div
          style={{
            position: "absolute",
            top: markTop,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <AppMark size={logoSize} />
        </div>
      </Sequence>

      <Reveal
        fromSec={0.28}
        style={{
          position: "absolute",
          top: eyebrowTop,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <span
          style={{
            fontFamily: heading,
            fontSize: vertical ? 78 : 60,
            fontWeight: 700,
            color: text,
            letterSpacing: "-0.04em",
          }}
        >
          {launchConfig.appName}
        </span>
      </Reveal>

      <Reveal
        fromSec={0.62}
        style={{
          position: "absolute",
          top: headlineTop,
          left: 50,
          right: 50,
          textAlign: "center",
          fontFamily: heading,
          fontSize: vertical ? 44 : 34,
          fontWeight: 600,
          color: accent,
        }}
      >
        {launchConfig.intro.headline}
      </Reveal>

      <Reveal
        fromSec={0.92}
        style={{
          position: "absolute",
          top: subTop,
          left: 60,
          right: 60,
          textAlign: "center",
          fontFamily: body,
          fontSize: vertical ? 29 : 24,
          color: muted,
          letterSpacing: "0.01em",
        }}
      >
        {launchConfig.intro.subheadline}
      </Reveal>
    </AbsoluteFill>
  );
};

const OutroCard: React.FC<{ orientation: Orientation }> = ({ orientation }) => {
  const { height } = useVideoConfig();
  const vertical = orientation === "vertical";
  const { text, muted, accent, body, heading } = {
    ...launchConfig.brand.colors,
    body: launchConfig.brand.fonts.body,
    heading: launchConfig.brand.fonts.heading,
  };
  const logoSize = vertical ? 250 : 194;
  const markTop = Math.round(height * (vertical ? 0.34 : 0.27));
  const eyebrowTop = markTop + logoSize + (vertical ? 16 : 12);
  const headlineTop = eyebrowTop + (vertical ? 116 : 94);
  const subTop = headlineTop + (vertical ? 84 : 66);

  return (
    <AbsoluteFill style={{ backgroundColor: "rgba(2, 5, 4, 0.52)" }}>
      <Sequence from={secondsToFrames(0.08)}>
        <div
          style={{
            position: "absolute",
            top: markTop,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <AppMark size={logoSize} />
        </div>
      </Sequence>

      <Reveal
        fromSec={0.28}
        style={{
          position: "absolute",
          top: eyebrowTop,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <span
          style={{
            fontFamily: heading,
            fontSize: vertical ? 76 : 58,
            fontWeight: 700,
            color: text,
            letterSpacing: "-0.04em",
          }}
        >
          {launchConfig.appName}
        </span>
      </Reveal>

      <Reveal
        fromSec={0.62}
        style={{
          position: "absolute",
          top: headlineTop,
          left: 60,
          right: 60,
          textAlign: "center",
          fontFamily: heading,
          fontSize: vertical ? 44 : 34,
          fontWeight: 600,
          color: accent,
        }}
      >
        {launchConfig.outro.headline}
      </Reveal>

      <Reveal
        fromSec={0.96}
        style={{
          position: "absolute",
          top: subTop,
          left: 60,
          right: 60,
          textAlign: "center",
          fontFamily: body,
          fontSize: vertical ? 29 : 24,
          color: muted,
        }}
      >
        {launchConfig.outro.subheadline}
      </Reveal>
    </AbsoluteFill>
  );
};

const FeatureScene: React.FC<{
  item: TimelineScene;
  orientation: Orientation;
}> = ({ item, orientation }) => {
  const { width, height } = useVideoConfig();
  const vertical = orientation === "vertical";
  const { scene } = item;
  const captionWidth = vertical ? width - 150 : Math.round(width * 0.44);
  const captionTop = vertical ? 156 : Math.round(height * 0.34);
  const captionLeft = vertical ? 75 : 112;
  const revealAtSec = getCaptionRevealSec(scene);
  const exitAtSec =
    scene.captionExitSec ??
    Math.max(2.2, scene.trimEndSec - scene.trimStartSec - 1.0);

  const callout = scene.callout;
  const calloutTop = vertical
    ? callout?.side === "left"
      ? 1240
      : 1020
    : callout?.side === "left"
      ? 680
      : 170;
  const calloutLeft = vertical
    ? callout?.side === "left"
      ? 40
      : undefined
    : callout?.side === "left"
      ? 890
      : undefined;
  const calloutRight = vertical
    ? callout?.side === "right"
      ? 40
      : undefined
    : callout?.side === "right"
      ? 64
      : undefined;

  return (
    <AbsoluteFill>
      {/* Subtle focused halo behind phone */}
      <AbsoluteFill
        style={{
          position: "absolute",
          background: `radial-gradient(ellipse at ${vertical ? "50% 61%" : "72% 52%"}, ${launchConfig.brand.colors.accent}18 0%, transparent 52%)`,
          pointerEvents: "none",
        }}
      />

      {/* Ground contact shadow under floating phone */}
      <div
        style={{
          position: "absolute",
          left: vertical ? "50%" : "74%",
          top: vertical ? "84%" : "90%",
          width: vertical ? 640 : 420,
          height: vertical ? 140 : 96,
          transform: "translate(-50%, -50%)",
          background:
            "radial-gradient(ellipse, rgba(0,0,0,0.82) 0%, rgba(0,0,0,0.3) 44%, transparent 72%)",
          filter: "blur(18px)",
          opacity: 0.85,
          pointerEvents: "none",
        }}
      />

      {/* Kinetic headline */}
      <div
        style={{
          position: "absolute",
          top: captionTop,
          left: captionLeft,
          right: vertical ? captionLeft : undefined,
          zIndex: 3,
        }}
      >
        <KineticCaption
          headline={scene.headline}
          subheadline={scene.subheadline}
          accentWord={scene.accentWord}
          revealAtSec={revealAtSec}
          exitAtSec={exitAtSec}
          align={vertical ? "center" : "left"}
          maxWidth={captionWidth}
          fontSize={vertical ? 74 : 56}
          subheadlineSize={vertical ? 30 : 25}
          fontFamily={launchConfig.brand.fonts.heading}
          bodyFontFamily={launchConfig.brand.fonts.body}
          textColor={launchConfig.brand.colors.text}
          mutedColor={launchConfig.brand.colors.muted}
          accentColor={launchConfig.brand.colors.accent}
        />
      </div>

      {/* 3D hardware phone */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 1,
        }}
      >
        <CinematicPhone
          clip={scene.clip}
          trimStartSec={scene.trimStartSec}
          durationInFrames={item.durationInFrames}
          playbackRate={scene.playbackRate}
          motion={scene.motion}
          orientation={orientation}
        />
      </div>

      {/* Floating glass UI callout card */}
      {callout ? (
        <FloatingCallout
          badge={callout.badge}
          title={callout.title}
          subtitle={callout.subtitle}
          icon={callout.icon}
          fromSec={callout.fromSec}
          exitAtSec={callout.exitAtSec}
          side={callout.side}
          top={calloutTop}
          left={calloutLeft}
          right={calloutRight}
          width={vertical ? 560 : 460}
        />
      ) : null}
    </AbsoluteFill>
  );
};

const MusicBed: React.FC<{
  sfxFrames: number[];
  voSpans: Array<{ startFrame: number; endFrame: number }>;
}> = ({ sfxFrames, voSpans }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();

  const curve = useMemo(
    () =>
      buildMusicVolumeCurve({
        durationInFrames,
        fps,
        sfxFrames,
        voSpans,
        baseVolume: launchConfig.timing.musicBaseVolume,
        duckAmount: launchConfig.timing.musicDuckAmount,
        voDuckAmount: launchConfig.timing.musicVoDuckAmount,
        fadeInSec: launchConfig.timing.musicFadeInSec,
        fadeOutSec: launchConfig.timing.musicFadeOutSec,
      }),
    [durationInFrames, fps, sfxFrames, voSpans],
  );

  if (!launchConfig.musicFile) {
    return null;
  }

  const volume = interpolate(frame, curve.frames, curve.values, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const trimBefore = Math.max(
    0,
    Math.round((launchConfig.timing.musicStartSec ?? 0) * fps),
  );

  return (
    <Audio
      src={staticFile(launchConfig.musicFile)}
      trimBefore={trimBefore}
      volume={volume}
      name="Music bed"
    />
  );
};

const SfxLayer: React.FC<{ events: ResolvedSfxEvent[] }> = ({ events }) => {
  const { fps, durationInFrames } = useVideoConfig();

  return (
    <>
      {events.map((event, index) => {
        const definition = sfxMap[event.event];
        if (!definition) {
          return null;
        }
        const rawStart = event.peakFrame - Math.round(definition.peakAtSec * fps);
        const from = Math.max(0, rawStart);
        if (from >= durationInFrames) {
          return null;
        }
        const trimBefore = Math.max(0, -rawStart);

        return (
          <Audio
            key={`${event.event}-${index}`}
            src={staticFile(definition.file)}
            from={from}
            trimBefore={trimBefore}
            volume={definition.volume}
            name={`SFX ${event.event}`}
          />
        );
      })}
    </>
  );
};

const VoiceoverLayer: React.FC<{ clips: ResolvedVoiceoverClip[] }> = ({
  clips,
}) => {
  const { durationInFrames } = useVideoConfig();

  return (
    <>
      {clips.map((clip) => {
        if (clip.startFrame < 0 || clip.startFrame >= durationInFrames) {
          return null;
        }
        return (
          <Audio
            key={`vo-${clip.id}`}
            src={staticFile(clip.file)}
            from={clip.startFrame}
            volume={clip.volume}
            name={`VO ${clip.id}`}
          />
        );
      })}
    </>
  );
};

const LaunchScene: React.FC<LaunchCompositionProps> = ({ orientation }) => {
  const timeline = getTimeline();
  const sfxEvents = useMemo(() => resolveSfxEvents(), []);
  const voiceoverClips = useMemo(() => resolveVoiceoverClips(), []);
  const sfxFrames = useMemo(
    () => sfxEvents.map((event) => event.peakFrame),
    [sfxEvents],
  );
  const voSpans = useMemo(
    () =>
      voiceoverClips.map((c) => ({
        startFrame: c.startFrame,
        endFrame: c.endFrame,
      })),
    [voiceoverClips],
  );

  return (
    <AbsoluteFill
      style={{ backgroundColor: launchConfig.brand.colors.background }}
    >
      <Background />

      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={timeline.introFrames}>
          <IntroCard orientation={orientation} />
        </TransitionSeries.Sequence>

        {timeline.scenes.flatMap((item) => {
          const nodes = [];
          if (item.transitionFrames > 0) {
            nodes.push(
              <TransitionSeries.Transition
                key={`transition-${item.scene.id}`}
                presentation={getTransitionPresentation(item.scene.transition)}
                timing={getTransitionTiming(
                  item.scene.transition,
                  item.transitionFrames,
                )}
              />,
            );
          }
          nodes.push(
            <TransitionSeries.Sequence
              key={`scene-${item.scene.id}`}
              durationInFrames={item.durationInFrames}
            >
              <FeatureScene item={item} orientation={orientation} />
            </TransitionSeries.Sequence>,
          );
          return nodes;
        })}

        {timeline.outroTransitionFrames > 0 ? (
          <TransitionSeries.Transition
            key="transition-outro"
            presentation={getTransitionPresentation(
              launchConfig.outro.transition,
            )}
            timing={getTransitionTiming(
              launchConfig.outro.transition,
              timeline.outroTransitionFrames,
            )}
          />
        ) : null}

        <TransitionSeries.Sequence durationInFrames={timeline.outroFrames}>
          <OutroThemesCard orientation={orientation} />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      <MusicBed sfxFrames={sfxFrames} voSpans={voSpans} />
      <SfxLayer events={sfxEvents} />
      <VoiceoverLayer clips={voiceoverClips} />
    </AbsoluteFill>
  );
};

export const LaunchComposition: React.FC<LaunchCompositionProps> = (props) => {
  return (
    <FontProvider>
      <LaunchScene {...props} />
    </FontProvider>
  );
};
