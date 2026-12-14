import { useMemo } from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { measureText } from "@remotion/layout-utils";

export type CaptionOverlayProps = {
  headline: string;
  subheadline?: string;
  maxWidth: number;
  fontSize: number;
  subheadlineSize: number;
  fontFamily: string;
  bodyFontFamily: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  revealAtSec?: number;
  align?: "left" | "center";
};

const wrapText = ({
  text,
  fontFamily,
  fontWeight,
  fontSize,
  maxWidth,
}: {
  text: string;
  fontFamily: string;
  fontWeight: number;
  fontSize: number;
  maxWidth: number;
}) => {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) {
    return [];
  }

  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    const width = measureText({
      text: candidate,
      fontFamily,
      fontWeight,
      fontSize,
      letterSpacing: "-0.02em",
    }).width;

    if (width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }

  if (current) {
    lines.push(current);
  }

  return lines;
};

export const CaptionOverlay: React.FC<CaptionOverlayProps> = ({
  headline,
  subheadline,
  maxWidth,
  fontSize,
  subheadlineSize,
  fontFamily,
  bodyFontFamily,
  textColor,
  mutedColor,
  accentColor,
  revealAtSec = 0,
  align = "left",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headlineLines = useMemo(
    () =>
      wrapText({
        text: headline,
        fontFamily,
        fontWeight: 600,
        fontSize,
        maxWidth,
      }),
    [headline, fontFamily, fontSize, maxWidth],
  );

  const subLines = useMemo(
    () =>
      subheadline
        ? wrapText({
            text: subheadline,
            fontFamily: bodyFontFamily,
            fontWeight: 400,
            fontSize: subheadlineSize,
            maxWidth: maxWidth * 0.9,
          })
        : [],
    [subheadline, bodyFontFamily, subheadlineSize, maxWidth],
  );

  const revealFrame = Math.round(revealAtSec * fps);
  const lineStagger = Math.max(2, Math.round(0.07 * fps));
  const lineDuration = Math.max(8, Math.round(0.48 * fps));
  const headlineLineHeight = Math.round(fontSize * 1.1);
  const subLineHeight = Math.round(subheadlineSize * 1.42);
  const subRevealFrame = revealFrame + Math.round(0.28 * fps);

  const accentProgress = spring({
    frame: frame - revealFrame + Math.round(0.04 * fps),
    fps,
    durationInFrames: Math.max(8, Math.round(0.4 * fps)),
    durationRestThreshold: 0.001,
    config: { damping: 200, stiffness: 120, mass: 0.8 },
  });

  const subProgress = spring({
    frame: frame - subRevealFrame,
    fps,
    durationInFrames: Math.max(8, Math.round(0.5 * fps)),
    durationRestThreshold: 0.001,
    config: { damping: 200, stiffness: 110, mass: 0.9 },
  });

  const textAlign = align === "center" ? "center" : "left";
  const minHeight =
    18 +
    headlineLines.length * headlineLineHeight +
    (subLines.length > 0 ? subLines.length * subLineHeight + 18 : 0);

  return (
    <div
      style={{
        width: maxWidth,
        minHeight,
        display: "flex",
        flexDirection: "column",
        alignItems: align === "center" ? "center" : "flex-start",
        textAlign,
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          width: Math.round(maxWidth * 0.06),
          height: 4,
          borderRadius: 999,
          background: accentColor,
          transform: `scaleX(${accentProgress})`,
          transformOrigin: "0% 50%",
          opacity: accentProgress,
          marginBottom: 14,
          boxShadow: `0 0 18px ${accentColor}66`,
        }}
      />

      {headlineLines.map((line, index) => {
        const progress = spring({
          frame:
            frame -
            (revealFrame + index * lineStagger),
          fps,
          durationInFrames: lineDuration,
          durationRestThreshold: 0.001,
          config: { damping: 200, stiffness: 115, mass: 0.9 },
        });
        const y = interpolate(progress, [0, 1], [110, 0]);
        const opacity = interpolate(progress, [0, 0.35, 1], [0, 1, 1]);

        return (
          <div
            key={`headline-${index}`}
            style={{
              height: headlineLineHeight,
              overflow: "hidden",
              width: "100%",
            }}
          >
            <div
              style={{
                fontFamily,
                fontSize,
                fontWeight: 600,
                lineHeight: `${headlineLineHeight}px`,
                letterSpacing: "-0.025em",
                color: textColor,
                opacity,
                transform: `translateY(${y}%)`,
                textShadow: "0 2px 28px rgba(0,0,0,0.42)",
                whiteSpace: "nowrap",
              }}
            >
              {line}
            </div>
          </div>
        );
      })}

      {subLines.length > 0 ? (
        <div
          style={{
            height: subLines.length * subLineHeight,
            overflow: "hidden",
            marginTop: 14,
            opacity: subProgress,
            transform: `translateY(${interpolate(subProgress, [0, 1], [18, 0])}px)`,
          }}
        >
          {subLines.map((line, index) => (
            <div
              key={`sub-${index}`}
              style={{
                fontFamily: bodyFontFamily,
                fontSize: subheadlineSize,
                fontWeight: 400,
                lineHeight: `${subLineHeight}px`,
                letterSpacing: "-0.01em",
                color: mutedColor,
                textShadow: "0 2px 20px rgba(0,0,0,0.35)",
                whiteSpace: "nowrap",
              }}
            >
              {line}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
};
