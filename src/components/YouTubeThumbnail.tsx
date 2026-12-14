import type { CSSProperties } from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { FontProvider } from "@/components/FontProvider";
import { launchConfig } from "@/config/launchConfig";

type PhoneFrameCardProps = {
  src: string;
  width: number;
  style: CSSProperties;
  highlighted?: boolean;
};

const PhoneFrameCard: React.FC<PhoneFrameCardProps> = ({
  src,
  width,
  style,
  highlighted = false,
}) => {
  const height = Math.round(width * (2340 / 1080));
  const bezelRadius = Math.round(width * 0.13);
  const screenRadius = Math.round(bezelRadius * 0.84);

  return (
    <div
      style={{
        position: "absolute",
        width,
        height,
        borderRadius: bezelRadius,
        padding: 7,
        background: highlighted
          ? "linear-gradient(145deg, #62786d 0%, #232b27 42%, #3f4e47 100%)"
          : "linear-gradient(145deg, #4b5c53 0%, #1a201d 45%, #2f3b35 100%)",
        boxShadow: highlighted
          ? "0 30px 76px rgba(0, 0, 0, 0.9), 0 0 44px rgba(53, 214, 154, 0.28), inset 0 1px 1px rgba(255,255,255,0.28)"
          : "0 24px 56px rgba(0, 0, 0, 0.82), inset 0 1px 1px rgba(255,255,255,0.16)",
        ...style,
      }}
    >
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          borderRadius: screenRadius,
          overflow: "hidden",
          backgroundColor: "#060a08",
          border: "1px solid rgba(255, 255, 255, 0.08)",
        }}
      >
        <Img
          src={staticFile(src)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block",
          }}
        />
        {/* Top punch-hole lens */}
        <div
          style={{
            position: "absolute",
            top: 8,
            left: "50%",
            transform: "translateX(-50%)",
            width: 8,
            height: 8,
            borderRadius: "50%",
            backgroundColor: "#050706",
            border: "1px solid rgba(255,255,255,0.14)",
          }}
        />
        {/* Subtle glass sheen */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(120deg, rgba(255,255,255,0.13) 0%, rgba(255,255,255,0.03) 26%, transparent 52%)",
            pointerEvents: "none",
          }}
        />
      </div>
    </div>
  );
};

const ThumbnailBackdrop: React.FC<{
  scrim: string;
  glowPosition: string;
}> = ({ scrim, glowPosition }) => {
  const { accent, highlight } = launchConfig.brand.colors;
  return (
    <>
      <Img
        src={staticFile("bg/thumb-bg.jpg")}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          filter: "brightness(0.86) contrast(1.14)",
        }}
      />
      <AbsoluteFill style={{ background: scrim }} />
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at ${glowPosition}, ${accent}44 0%, ${highlight}1F 34%, transparent 66%)`,
          pointerEvents: "none",
        }}
      />
    </>
  );
};

const BrandLockup: React.FC<{ centered?: boolean; compact?: boolean }> = ({
  centered = false,
  compact = false,
}) => {
  const {
    colors: { accent, text },
    fonts: { heading },
  } = launchConfig.brand;

  const badgeSize = compact ? 46 : 58;

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: centered ? "center" : "flex-start",
        gap: compact ? 11 : 14,
      }}
    >
      <div
        style={{
          width: badgeSize,
          height: badgeSize,
          borderRadius: compact ? 12 : 15,
          background: "rgba(16, 24, 20, 0.88)",
          border: "1px solid rgba(53, 214, 154, 0.34)",
          boxShadow:
            "0 10px 26px rgba(0,0,0,0.6), 0 0 22px rgba(53,214,154,0.22)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: compact ? 6 : 7,
        }}
      >
        <Img
          src={staticFile("nextrep-mark.png")}
          style={{ width: "100%", height: "100%", objectFit: "contain" }}
        />
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          gap: 4,
        }}
      >
        <span
          style={{
            fontFamily: heading,
            fontSize: compact ? 19 : 23,
            fontWeight: 800,
            letterSpacing: "0.14em",
            color: text,
            lineHeight: 1,
          }}
        >
          NEXTREP
        </span>
        <span
          style={{
            fontSize: compact ? 11 : 13,
            fontWeight: 700,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            color: accent,
            lineHeight: 1,
          }}
        >
          Smart Workout & Progress Tracker
        </span>
      </div>
    </div>
  );
};

const GooglePlayBadge: React.FC<{ height: number }> = ({ height }) => (
  <div
    style={{
      display: "inline-flex",
      borderRadius: 12,
      overflow: "hidden",
      border: "1px solid rgba(255, 255, 255, 0.24)",
      boxShadow:
        "0 14px 32px rgba(0,0,0,0.72), 0 0 24px rgba(53,214,154,0.18)",
    }}
  >
    <Img
      src={staticFile("get-it-on-google-play-badge.png")}
      style={{ height, width: "auto", display: "block" }}
    />
  </div>
);

const YouTubeThumbnailCanvas: React.FC = () => {
  const {
    colors: { background, accent, text, muted },
    fonts: { heading, body },
  } = launchConfig.brand;

  const chips = ["Muscle Heatmap", "1RM Analytics", "Rest Timer"];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: background,
        overflow: "hidden",
        fontFamily: body,
      }}
    >
      <ThumbnailBackdrop
        scrim="linear-gradient(96deg, rgba(3, 8, 6, 0.94) 0%, rgba(4, 10, 7, 0.80) 44%, rgba(4, 10, 7, 0.22) 76%, rgba(3, 7, 5, 0.56) 100%)"
        glowPosition="74% 48%"
      />

      {/* Left Column — Hook, Brand, Pills & Play Badge */}
      <div
        style={{
          position: "absolute",
          left: 64,
          top: 56,
          bottom: 52,
          width: 530,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          zIndex: 10,
        }}
      >
        <BrandLockup />

        {/* Hero Headline + Feature Chips */}
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <h1
            style={{
              margin: 0,
              fontFamily: heading,
              fontSize: 92,
              fontWeight: 800,
              lineHeight: 0.94,
              letterSpacing: "-0.04em",
              color: text,
              textShadow: "0 12px 32px rgba(0, 0, 0, 0.78)",
            }}
          >
            Train With
            <br />
            <span
              style={{
                color: accent,
                textShadow: "0 0 36px rgba(53, 214, 154, 0.42)",
              }}
            >
              Intention.
            </span>
          </h1>

          <p
            style={{
              margin: 0,
              fontSize: 25,
              fontWeight: 500,
              lineHeight: 1.32,
              color: "#D3DDD8",
              maxWidth: 495,
            }}
          >
            Log sets fast, visualize every muscle trained, and watch your strength climb.
          </p>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            {chips.map((label) => (
              <div
                key={label}
                style={{
                  padding: "9px 16px",
                  borderRadius: 999,
                  background: "rgba(18, 28, 23, 0.86)",
                  border: "1px solid rgba(53, 214, 154, 0.36)",
                  color: "#E8F7F0",
                  fontSize: 16,
                  fontWeight: 600,
                  letterSpacing: "-0.01em",
                  boxShadow: "0 8px 18px rgba(0,0,0,0.45)",
                }}
              >
                {label}
              </div>
            ))}
          </div>
        </div>

        {/* Bottom-left Google Play CTA (keeps bottom-right clear for YT timestamp) */}
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <GooglePlayBadge height={62} />
          <span
            style={{
              fontSize: 16,
              fontWeight: 600,
              color: muted,
            }}
          >
            4 Custom Themes · 3D Demos
          </span>
        </div>
      </div>

      {/* Right Column — 3-Phone Fanned Showcase */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          perspective: "1500px",
          pointerEvents: "none",
        }}
      >
        <PhoneFrameCard
          src="thumb-home.jpg"
          width={248}
          style={{
            left: 632,
            top: 96,
            zIndex: 2,
            transform: "rotateZ(-9deg) rotateY(16deg)",
            filter: "brightness(0.9)",
          }}
        />
        <PhoneFrameCard
          src="thumb-strength.jpg"
          width={254}
          style={{
            left: 970,
            top: 84,
            zIndex: 3,
            transform: "rotateZ(8.5deg) rotateY(-15deg)",
            filter: "brightness(0.94)",
          }}
        />
        <PhoneFrameCard
          src="thumb-heatmap.jpg"
          width={286}
          highlighted
          style={{
            left: 790,
            top: 48,
            zIndex: 5,
            transform: "rotateZ(-1.5deg)",
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

const VerticalThumbnailCanvas: React.FC = () => {
  const {
    colors: { background, accent, text, muted },
    fonts: { heading, body },
  } = launchConfig.brand;

  const chips = ["Muscle Heatmap", "1RM Curve", "Rest Timer"];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: background,
        overflow: "hidden",
        fontFamily: body,
      }}
    >
      <ThumbnailBackdrop
        scrim="linear-gradient(180deg, rgba(3, 8, 6, 0.92) 0%, rgba(4, 10, 7, 0.62) 28%, rgba(4, 10, 7, 0.25) 62%, rgba(3, 8, 6, 0.90) 100%)"
        glowPosition="50% 54%"
      />

      {/* Top Editorial Block */}
      <div
        style={{
          position: "absolute",
          top: 92,
          left: 64,
          right: 64,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          gap: 24,
          zIndex: 10,
        }}
      >
        <BrandLockup centered />

        <h1
          style={{
            margin: 0,
            fontFamily: heading,
            fontSize: 106,
            fontWeight: 800,
            lineHeight: 0.94,
            letterSpacing: "-0.04em",
            color: text,
            textShadow: "0 14px 36px rgba(0, 0, 0, 0.8)",
          }}
        >
          Train With{" "}
          <span
            style={{
              color: accent,
              textShadow: "0 0 40px rgba(53, 214, 154, 0.44)",
            }}
          >
            Intention.
          </span>
        </h1>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: 12,
          }}
        >
          {chips.map((label) => (
            <div
              key={label}
              style={{
                padding: "10px 20px",
                borderRadius: 999,
                background: "rgba(18, 28, 23, 0.88)",
                border: "1px solid rgba(53, 214, 154, 0.38)",
                color: "#E8F7F0",
                fontSize: 20,
                fontWeight: 600,
                letterSpacing: "-0.01em",
                boxShadow: "0 10px 22px rgba(0,0,0,0.48)",
              }}
            >
              {label}
            </div>
          ))}
        </div>
      </div>

      {/* Center 3-Phone Fanned Showcase */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          perspective: "1600px",
          pointerEvents: "none",
        }}
      >
        <PhoneFrameCard
          src="thumb-home.jpg"
          width={388}
          style={{
            left: 52,
            top: 568,
            zIndex: 2,
            transform: "rotateZ(-8deg) rotateY(15deg)",
            filter: "brightness(0.88)",
          }}
        />
        <PhoneFrameCard
          src="thumb-strength.jpg"
          width={388}
          style={{
            left: 640,
            top: 568,
            zIndex: 3,
            transform: "rotateZ(8deg) rotateY(-15deg)",
            filter: "brightness(0.92)",
          }}
        />
        <PhoneFrameCard
          src="thumb-heatmap.jpg"
          width={472}
          highlighted
          style={{
            left: 304,
            top: 484,
            zIndex: 5,
            transform: "rotateZ(0deg)",
          }}
        />
      </div>

      {/* Bottom CTA Lockup */}
      <div
        style={{
          position: "absolute",
          bottom: 108,
          left: 64,
          right: 64,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 16,
          zIndex: 10,
        }}
      >
        <span
          style={{
            fontSize: 23,
            fontWeight: 600,
            color: muted,
            letterSpacing: "0.01em",
          }}
        >
          4 Custom Themes · 3D Form Demos · Share Cards
        </span>
        <GooglePlayBadge height={76} />
      </div>
    </AbsoluteFill>
  );
};

const FeatureGraphicCanvas: React.FC = () => {
  const {
    colors: { background, accent, text, muted },
    fonts: { heading, body },
  } = launchConfig.brand;

  const chips = ["Muscle Heatmap", "1RM Analytics", "Rest Timer"];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: background,
        overflow: "hidden",
        fontFamily: body,
      }}
    >
      <ThumbnailBackdrop
        scrim="linear-gradient(96deg, rgba(3, 8, 6, 0.94) 0%, rgba(4, 10, 7, 0.82) 44%, rgba(4, 10, 7, 0.24) 76%, rgba(3, 7, 5, 0.56) 100%)"
        glowPosition="74% 50%"
      />

      {/* Left Column — Compact 1024x500 Hierarchy */}
      <div
        style={{
          position: "absolute",
          left: 48,
          top: 38,
          bottom: 36,
          width: 432,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          zIndex: 10,
        }}
      >
        <BrandLockup compact />

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <h1
            style={{
              margin: 0,
              fontFamily: heading,
              fontSize: 68,
              fontWeight: 800,
              lineHeight: 0.95,
              letterSpacing: "-0.04em",
              color: text,
              textShadow: "0 10px 28px rgba(0, 0, 0, 0.78)",
            }}
          >
            Train With
            <br />
            <span
              style={{
                color: accent,
                textShadow: "0 0 30px rgba(53, 214, 154, 0.42)",
              }}
            >
              Intention.
            </span>
          </h1>

          <p
            style={{
              margin: 0,
              fontSize: 19,
              fontWeight: 500,
              lineHeight: 1.32,
              color: "#D3DDD8",
              maxWidth: 410,
            }}
          >
            Log sets fast, visualize every muscle trained, and watch your strength climb.
          </p>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {chips.map((label) => (
              <div
                key={label}
                style={{
                  padding: "7px 13px",
                  borderRadius: 999,
                  background: "rgba(18, 28, 23, 0.86)",
                  border: "1px solid rgba(53, 214, 154, 0.36)",
                  color: "#E8F7F0",
                  fontSize: 13,
                  fontWeight: 600,
                  letterSpacing: "-0.01em",
                  boxShadow: "0 6px 14px rgba(0,0,0,0.45)",
                }}
              >
                {label}
              </div>
            ))}
          </div>
        </div>

        <span
          style={{
            fontSize: 14,
            fontWeight: 600,
            color: muted,
            letterSpacing: "0.01em",
            whiteSpace: "nowrap",
          }}
        >
          4 Signature Themes · 3D Form Demos · Share Cards
        </span>
      </div>

      {/* Right Column — 3-Phone Fanned Showcase sized cleanly for 500px height */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          perspective: "1400px",
          pointerEvents: "none",
        }}
      >
        <PhoneFrameCard
          src="thumb-home.jpg"
          width={172}
          style={{
            left: 508,
            top: 64,
            zIndex: 2,
            transform: "rotateZ(-8.5deg) rotateY(16deg)",
            filter: "brightness(0.9)",
          }}
        />
        <PhoneFrameCard
          src="thumb-strength.jpg"
          width={176}
          style={{
            left: 786,
            top: 56,
            zIndex: 3,
            transform: "rotateZ(8deg) rotateY(-15deg)",
            filter: "brightness(0.94)",
          }}
        />
        <PhoneFrameCard
          src="thumb-heatmap.jpg"
          width={196}
          highlighted
          style={{
            left: 638,
            top: 30,
            zIndex: 5,
            transform: "rotateZ(-1.5deg)",
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

export const YouTubeThumbnail: React.FC = () => {
  return (
    <FontProvider>
      <YouTubeThumbnailCanvas />
    </FontProvider>
  );
};

export const VerticalThumbnail: React.FC = () => {
  return (
    <FontProvider>
      <VerticalThumbnailCanvas />
    </FontProvider>
  );
};

export const PlayFeatureGraphic: React.FC = () => {
  return (
    <FontProvider>
      <FeatureGraphicCanvas />
    </FontProvider>
  );
};
