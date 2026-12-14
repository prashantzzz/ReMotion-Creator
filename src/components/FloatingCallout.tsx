import type { ReactNode } from "react";
import {
  Dumbbell,
  Flame,
  Share2,
  Timer,
  TrendingUp,
  Zap,
} from "lucide-react";
import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { launchConfig } from "@/config/launchConfig";

export type CalloutIcon = "zap" | "timer" | "dumbbell" | "flame" | "trending" | "share";

export type FloatingCalloutProps = {
  badge?: string;
  title: string;
  subtitle: string;
  icon?: CalloutIcon;
  fromSec: number;
  exitAtSec?: number;
  side: "left" | "right";
  top: number;
  left?: number;
  right?: number;
  width?: number;
  tiltDeg?: number;
};

const renderIcon = (icon: CalloutIcon | undefined): ReactNode => {
  const props = { size: 34, strokeWidth: 2.6, color: "#03110A" };
  switch (icon) {
    case "timer":
      return <Timer {...props} />;
    case "dumbbell":
      return <Dumbbell {...props} />;
    case "flame":
      return <Flame {...props} />;
    case "trending":
      return <TrendingUp {...props} />;
    case "share":
      return <Share2 {...props} />;
    case "zap":
    default:
      return <Zap {...props} />;
  }
};

export const FloatingCallout: React.FC<FloatingCalloutProps> = ({
  badge,
  title,
  subtitle,
  icon = "zap",
  fromSec,
  exitAtSec,
  side,
  top,
  left,
  right,
  width = 560,
  tiltDeg,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const startFrame = Math.round(fromSec * fps);

  const enter = spring({
    frame: frame - startFrame,
    fps,
    durationInFrames: Math.round(0.52 * fps),
    config: { damping: 17, stiffness: 145, mass: 0.85 },
  });

  const exit =
    exitAtSec !== undefined
      ? interpolate(
          frame,
          [Math.round(exitAtSec * fps), Math.round((exitAtSec + 0.3) * fps)],
          [0, 1],
          {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.in(Easing.cubic),
          },
        )
      : 0;

  const opacity = enter * (1 - exit);
  if (opacity <= 0.005) {
    return null;
  }

  const direction = side === "left" ? -1 : 1;
  const slideX =
    interpolate(enter, [0, 1], [direction * 60, 0]) + exit * direction * 34;
  const floatY = Math.sin((frame - startFrame) / (fps * 1.35)) * 5;
  const scale = interpolate(enter, [0, 1], [0.86, 1]) * (1 - exit * 0.06);
  const rotateY = tiltDeg ?? (side === "left" ? 6 : -6);

  const {
    colors: { accent, highlight, text, muted },
    fonts,
  } = launchConfig.brand;

  return (
    <div
      style={{
        position: "absolute",
        top,
        left,
        right,
        width,
        zIndex: 4,
        opacity,
        pointerEvents: "none",
        transform: `perspective(1000px) translate3d(${slideX}px, ${floatY}px, 0) rotateY(${rotateY}deg) scale(${scale})`,
        transformOrigin: side === "left" ? "left center" : "right center",
        willChange: "transform, opacity",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 20,
          padding: "22px 26px",
          borderRadius: 26,
          background:
            "linear-gradient(145deg, rgba(16, 30, 23, 0.98) 0%, rgba(7, 13, 10, 0.97) 100%)",
          border: "1.5px solid rgba(53, 214, 154, 0.52)",
          boxShadow: [
            "0 28px 56px rgba(0, 0, 0, 0.78)",
            "0 0 36px rgba(53, 214, 154, 0.22)",
            "inset 0 1.5px 0 rgba(255, 255, 255, 0.18)",
          ].join(", "),
          backdropFilter: "blur(20px)",
        }}
      >
        <div
          style={{
            width: 64,
            height: 64,
            borderRadius: 18,
            flexShrink: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: `linear-gradient(135deg, ${accent} 0%, ${highlight} 100%)`,
            boxShadow: `0 10px 24px rgba(53, 214, 154, 0.34), inset 0 1px 0 rgba(255, 255, 255, 0.45)`,
          }}
        >
          {renderIcon(icon)}
        </div>

        <div style={{ minWidth: 0, flex: 1 }}>
          {badge ? (
            <div
              style={{
                fontFamily: fonts.body,
                fontSize: 14,
                fontWeight: 800,
                letterSpacing: "0.09em",
                textTransform: "uppercase",
                color: accent,
                marginBottom: 4,
              }}
            >
              {badge}
            </div>
          ) : null}
          <div
            style={{
              fontFamily: fonts.heading,
              fontSize: 30,
              fontWeight: 700,
              lineHeight: 1.15,
              color: text,
              letterSpacing: "-0.025em",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {title}
          </div>
          <div
            style={{
              fontFamily: fonts.body,
              fontSize: 19,
              fontWeight: 500,
              lineHeight: 1.32,
              color: muted,
              marginTop: 4,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {subtitle}
          </div>
        </div>
      </div>
    </div>
  );
};
