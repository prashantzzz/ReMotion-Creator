import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export type KineticCaptionProps = {
  headline: string;
  subheadline?: string;
  accentWord?: string;
  revealAtSec: number;
  exitAtSec: number;
  align: "left" | "center";
  maxWidth: number;
  fontSize: number;
  subheadlineSize: number;
  fontFamily: string;
  bodyFontFamily: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
};

export const KineticCaption: React.FC<KineticCaptionProps> = ({
  headline,
  subheadline,
  accentWord,
  revealAtSec,
  exitAtSec,
  align,
  maxWidth,
  fontSize,
  subheadlineSize,
  fontFamily,
  bodyFontFamily,
  textColor,
  mutedColor,
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = headline.trim().split(/\s+/).filter(Boolean);
  const accentKey = accentWord?.toLowerCase().replace(/[.,!?…]/g, "");
  const exitFrame = Math.round(exitAtSec * fps);
  const exit = interpolate(
    frame,
    [exitFrame, exitFrame + Math.round(0.42 * fps)],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const subProgress = spring({
    frame: frame - Math.round((revealAtSec + 0.3) * fps),
    fps,
    durationInFrames: Math.round(0.42 * fps),
    config: { damping: 22, stiffness: 110, mass: 0.9 },
  });
  const justification = align === "center" ? "center" : "flex-start";

  return (
    <div
      style={{
        width: maxWidth,
        display: "flex",
        flexDirection: "column",
        alignItems: align === "center" ? "center" : "flex-start",
        textAlign: align,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          width: "100%",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: justification,
          columnGap: "0.19em",
          rowGap: "0.01em",
          fontFamily,
          fontSize,
          fontWeight: 600,
          lineHeight: 1.03,
          letterSpacing: "-0.045em",
        }}
      >
        {words.map((word, index) => {
          const progress = spring({
            frame: frame - Math.round(revealAtSec * fps) - index * Math.round(0.065 * fps),
            fps,
            durationInFrames: Math.round(0.48 * fps),
            config: { damping: 22, stiffness: 125, mass: 0.82 },
          });
          const wordOpacity = interpolate(progress, [0, 0.4, 1], [0, 1, 1]) * (1 - exit);
          const wordY = interpolate(progress, [0, 1], [0.58, 0]) * 100 - exit * 22;
          const wordScale = interpolate(progress, [0, 1], [0.96, 1]);
          const key = word.toLowerCase().replace(/[.,!?…]/g, "");

          return (
            <span
              key={`${index}-${word}`}
              style={{
                display: "inline-block",
                color: key === accentKey ? accentColor : textColor,
                opacity: wordOpacity,
                filter: `blur(${interpolate(progress, [0, 1], [8, 0])}px)`,
                transform: `translate3d(0, ${wordY}%, 0) rotateX(${interpolate(progress, [0, 1], [-8, 0])}deg) scale(${wordScale})`,
                transformOrigin: "50% 100%",
                willChange: "transform, opacity, filter",
              }}
            >
              {word}
            </span>
          );
        })}
      </div>

      {subheadline ? (
        <div
          style={{
            marginTop: 16,
            maxWidth: maxWidth * 0.92,
            fontFamily: bodyFontFamily,
            fontSize: subheadlineSize,
            fontWeight: 400,
            lineHeight: 1.32,
            color: mutedColor,
            opacity: subProgress * (1 - exit),
            transform: `translate3d(0, ${interpolate(subProgress, [0, 1], [18, 0]) - exit * 12}px, 0)`,
          }}
        >
          {subheadline}
        </div>
      ) : null}
    </div>
  );
};
