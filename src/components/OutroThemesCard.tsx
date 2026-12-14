import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { launchConfig, type Orientation } from "@/config/launchConfig";

type ThemeItem = {
  name: string;
  accent: string;
  file: string;
};

const THEMES: ThemeItem[] = [
  { name: "Lavender", accent: "#B898FF", file: "themes/theme1-lavender.jpg" },
  { name: "Rose", accent: "#FF5C9E", file: "themes/theme2-rose.jpg" },
  { name: "Teal", accent: "#1CD4B8", file: "themes/theme3-teal.jpg" },
  { name: "Coral", accent: "#FF8A34", file: "themes/theme4-coral.jpg" },
];

type CardLayout = {
  left: number;
  top: number;
  rotZ: number;
  rotY: number;
  scale: number;
  delaySec: number;
};

const VERTICAL_LAYOUTS: CardLayout[] = [
  { left: 68, top: 492, rotZ: -10, rotY: 16, scale: 0.89, delaySec: 0.18 },
  { left: 242, top: 534, rotZ: -4, rotY: 10, scale: 0.92, delaySec: 0.45 },
  { left: 430, top: 572, rotZ: 3, rotY: -6, scale: 0.95, delaySec: 0.72 },
  { left: 635, top: 600, rotZ: 9, rotY: -12, scale: 0.99, delaySec: 0.99 },
];

const LANDSCAPE_LAYOUTS: CardLayout[] = [
  { left: 760, top: 165, rotZ: -9, rotY: 16, scale: 0.9, delaySec: 0.18 },
  { left: 970, top: 185, rotZ: -3, rotY: 10, scale: 0.93, delaySec: 0.45 },
  { left: 1190, top: 200, rotZ: 3, rotY: -6, scale: 0.96, delaySec: 0.72 },
  { left: 1430, top: 215, rotZ: 8, rotY: -12, scale: 1.0, delaySec: 0.99 },
];

export const OutroThemesCard: React.FC<{ orientation: Orientation }> = ({
  orientation,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const vertical = orientation === "vertical";
  const {
    colors: { text, muted, accent },
    fonts: { heading, body },
  } = launchConfig.brand;

  const headerEnter = spring({
    frame: frame - Math.round(0.1 * fps),
    fps,
    durationInFrames: Math.round(0.55 * fps),
    config: { damping: 24, stiffness: 120, mass: 0.9 },
  });

  const ctaEnter = spring({
    frame: frame - Math.round(1.18 * fps),
    fps,
    durationInFrames: Math.round(0.55 * fps),
    config: { damping: 22, stiffness: 115, mass: 0.9 },
  });

  const badgeEnter = spring({
    frame: frame - Math.round(1.42 * fps),
    fps,
    durationInFrames: Math.round(0.5 * fps),
    config: { damping: 18, stiffness: 135, mass: 0.85 },
  });

  const swayX = Math.sin(frame / (fps * 1.8)) * 5;
  const swayY = Math.cos(frame / (fps * 2.1)) * 4;

  const layouts = vertical ? VERTICAL_LAYOUTS : LANDSCAPE_LAYOUTS;
  const cardWidth = vertical ? 355 : 340;
  const cardHeight = Math.round(cardWidth * (2340 / 1080));

  const playBadge = (
    <div
      style={{
        display: "inline-flex",
        borderRadius: 14,
        overflow: "hidden",
        border: "1px solid rgba(255, 255, 255, 0.24)",
        boxShadow:
          "0 14px 32px rgba(0, 0, 0, 0.72), 0 0 26px rgba(53, 214, 154, 0.18)",
        opacity: badgeEnter,
        transform: `translateY(${interpolate(badgeEnter, [0, 1], [16, 0])}px) scale(${interpolate(badgeEnter, [0, 1], [0.92, 1])})`,
      }}
    >
      <Img
        src={staticFile("get-it-on-google-play-badge.png")}
        width={vertical ? 268 : 254}
        height={vertical ? 80 : 76}
        style={{
          width: vertical ? 268 : 254,
          height: vertical ? 80 : 76,
          objectFit: "contain",
          display: "block",
        }}
      />
    </div>
  );

  const themePills = (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        justifyContent: vertical ? "center" : "flex-start",
        gap: 12,
      }}
    >
      {THEMES.map((theme, idx) => {
        const delay = layouts[idx].delaySec;
        const pillProgress = spring({
          frame: frame - Math.round(delay * fps),
          fps,
          durationInFrames: Math.round(0.42 * fps),
          config: { damping: 20, stiffness: 135, mass: 0.85 },
        });
        return (
          <div
            key={theme.name}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 9,
              padding: "9px 16px",
              borderRadius: 999,
              background: "rgba(12, 20, 16, 0.9)",
              border: `1.5px solid ${theme.accent}70`,
              boxShadow: `0 8px 20px rgba(0, 0, 0, 0.45), 0 0 18px ${theme.accent}22`,
              opacity: pillProgress,
              transform: `translateY(${interpolate(pillProgress, [0, 1], [12, 0])}px) scale(${interpolate(pillProgress, [0, 1], [0.92, 1])})`,
            }}
          >
            <span
              style={{
                width: 11,
                height: 11,
                borderRadius: "999px",
                backgroundColor: theme.accent,
                boxShadow: `0 0 10px ${theme.accent}`,
              }}
            />
            <span
              style={{
                fontFamily: body,
                fontSize: vertical ? 19 : 18,
                fontWeight: 600,
                color: text,
                letterSpacing: "-0.01em",
              }}
            >
              {theme.name}
            </span>
          </div>
        );
      })}
    </div>
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "rgba(2, 5, 4, 0.56)" }}>
      {/* Soft themed ambient aura behind the stacked cards */}
      <AbsoluteFill
        style={{
          background: vertical
            ? "radial-gradient(ellipse at 54% 58%, rgba(184, 152, 255, 0.14) 0%, rgba(28, 212, 184, 0.10) 42%, transparent 72%)"
            : "radial-gradient(ellipse at 70% 52%, rgba(184, 152, 255, 0.15) 0%, rgba(28, 212, 184, 0.11) 42%, transparent 72%)",
          pointerEvents: "none",
        }}
      />

      {/* Brand header */}
      <div
        style={{
          position: "absolute",
          top: vertical ? 180 : 195,
          left: vertical ? 64 : 100,
          right: vertical ? 64 : undefined,
          width: vertical ? undefined : 580,
          display: "flex",
          flexDirection: "column",
          alignItems: vertical ? "center" : "flex-start",
          textAlign: vertical ? "center" : "left",
          opacity: headerEnter,
          transform: `translateY(${interpolate(headerEnter, [0, 1], [20, 0])}px)`,
          zIndex: 6,
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 12,
            marginBottom: 16,
          }}
        >
          <Img
            src={staticFile("nextrep-mark.png")}
            width={44}
            height={44}
            style={{ width: 44, height: 44, objectFit: "contain" }}
          />
          <span
            style={{
              fontFamily: heading,
              fontSize: 28,
              fontWeight: 700,
              color: text,
              letterSpacing: "-0.03em",
            }}
          >
            {launchConfig.appName}
          </span>
        </div>

        <div
          style={{
            fontFamily: heading,
            fontSize: vertical ? 66 : 60,
            fontWeight: 700,
            lineHeight: 1.04,
            letterSpacing: "-0.04em",
            color: text,
          }}
        >
          Four themes.{" "}
          <span style={{ color: accent }}>Your style.</span>
        </div>

        <div
          style={{
            marginTop: 14,
            fontFamily: body,
            fontSize: vertical ? 27 : 25,
            color: muted,
            lineHeight: 1.3,
          }}
        >
          Switch palettes anytime — built for focus.
        </div>

        {!vertical ? (
          <div style={{ marginTop: 34 }}>
            {themePills}
            <div
              style={{
                marginTop: 34,
                fontFamily: heading,
                fontSize: 34,
                fontWeight: 700,
                color: accent,
                letterSpacing: "-0.025em",
                opacity: ctaEnter,
                transform: `translateY(${interpolate(ctaEnter, [0, 1], [14, 0])}px)`,
              }}
            >
              {launchConfig.outro.headline}
            </div>
            <div
              style={{
                marginTop: 8,
                fontFamily: body,
                fontSize: 22,
                color: muted,
                opacity: ctaEnter,
              }}
            >
              {launchConfig.outro.subheadline}
            </div>
            <div style={{ marginTop: 26 }}>{playBadge}</div>
          </div>
        ) : null}
      </div>

      {/* Stacked / fanned 3D theme phone cards */}
      {THEMES.map((theme, idx) => {
        const layout = layouts[idx];
        const enter = spring({
          frame: frame - Math.round(layout.delaySec * fps),
          fps,
          durationInFrames: Math.round(0.62 * fps),
          config: { damping: 18, stiffness: 120, mass: 0.95 },
        });
        const cardScale =
          layout.scale * interpolate(enter, [0, 1], [0.78, 1]);
        const slideY = interpolate(enter, [0, 1], [220, 0]) + swayY * (0.4 + idx * 0.15);
        const slideX =
          interpolate(enter, [0, 1], [-80 + idx * 35, 0]) +
          swayX * (0.3 + idx * 0.15);
        const rotZ = layout.rotZ + interpolate(enter, [0, 1], [-8, 0]);
        const rotY = layout.rotY + interpolate(enter, [0, 1], [14, 0]);

        return (
          <div
            key={theme.name}
            style={{
              position: "absolute",
              left: layout.left,
              top: layout.top,
              width: cardWidth,
              height: cardHeight,
              zIndex: idx + 1,
              opacity: interpolate(enter, [0, 0.25, 1], [0, 1, 1]),
              transform: `perspective(1400px) translate3d(${slideX}px, ${slideY}px, ${idx * 24}px) rotateY(${rotY}deg) rotateZ(${rotZ}deg) scale(${cardScale})`,
              transformOrigin: "50% 60%",
              willChange: "transform, opacity",
            }}
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                padding: 7,
                boxSizing: "border-box",
                borderRadius: 36,
                background:
                  "linear-gradient(145deg, #4b5952 0%, #161d19 45%, #2b3530 100%)",
                border: `1.5px solid ${theme.accent}77`,
                boxShadow: [
                  "0 30px 64px rgba(0, 0, 0, 0.84)",
                  `0 0 32px ${theme.accent}24`,
                  "inset 0 1px 0 rgba(255, 255, 255, 0.2)",
                ].join(", "),
              }}
            >
              <div
                style={{
                  position: "relative",
                  width: "100%",
                  height: "100%",
                  overflow: "hidden",
                  borderRadius: 30,
                  background: "#050907",
                }}
              >
                <Img
                  src={staticFile(theme.file)}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    display: "block",
                  }}
                />

                {/* Top-left theme label pill so every stacked card is identifiable at a glance */}
                <div
                  style={{
                    position: "absolute",
                    top: 14,
                    left: 14,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 7,
                    padding: "6px 12px",
                    borderRadius: 999,
                    background: "rgba(6, 10, 8, 0.86)",
                    border: `1px solid ${theme.accent}88`,
                    boxShadow: "0 6px 16px rgba(0,0,0,0.6)",
                  }}
                >
                  <span
                    style={{
                      width: 9,
                      height: 9,
                      borderRadius: "999px",
                      backgroundColor: theme.accent,
                      boxShadow: `0 0 8px ${theme.accent}`,
                    }}
                  />
                  <span
                    style={{
                      fontFamily: body,
                      fontSize: 15,
                      fontWeight: 700,
                      color: text,
                      letterSpacing: "0.01em",
                    }}
                  >
                    {theme.name}
                  </span>
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {/* Vertical bottom theme bar, CTA & Google Play badge inside safe zone */}
      {vertical ? (
        <div
          style={{
            position: "absolute",
            top: 1385,
            left: 48,
            right: 48,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 14,
            zIndex: 6,
          }}
        >
          {themePills}
          <div
            style={{
              textAlign: "center",
              fontFamily: heading,
              fontSize: 34,
              fontWeight: 700,
              color: accent,
              letterSpacing: "-0.025em",
              opacity: ctaEnter,
              transform: `translateY(${interpolate(ctaEnter, [0, 1], [14, 0])}px)`,
            }}
          >
            {launchConfig.outro.headline}
          </div>
          {playBadge}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
