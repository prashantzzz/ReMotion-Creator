import { useMemo } from "react";
import {
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Video } from "@remotion/media";
import type { ZoomFocalPoint } from "@/config/launchConfig";

export type PhoneFrameProps = {
  /** Filename inside public/clips/. */
  clip: string;
  trimStartSec: number;
  durationInFrames: number;
  zoom?: ZoomFocalPoint[];
  /** Rendered width of the device in pixels. Height follows the 9:19.5 screen. */
  width: number;
  glare?: boolean;
  island?: boolean;
  homeIndicator?: boolean;
  /** Extra static tilt in degrees, useful for the landscape layout. */
  tilt?: number;
};

type CameraState = {
  x: number;
  y: number;
  scale: number;
};

const SCREEN_ASPECT = 19.5 / 9;

export const PhoneFrame: React.FC<PhoneFrameProps> = ({
  clip,
  trimStartSec,
  durationInFrames,
  zoom = [],
  width,
  glare = true,
  island = true,
  homeIndicator = true,
  tilt = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const sortedZoom = useMemo(
    () => [...zoom].sort((a, b) => a.atSec - b.atSec),
    [zoom],
  );

  let camera: CameraState = { x: 0.5, y: 0.5, scale: 1 };
  for (const point of sortedZoom) {
    const start = Math.round(point.atSec * fps);
    if (frame < start) {
      break;
    }
    const duration = Math.max(1, Math.round(point.durationSec * fps));
    const progress = spring({
      frame: frame - start,
      fps,
      durationInFrames: duration,
      durationRestThreshold: 0.001,
      config: { damping: 200, stiffness: 90, mass: 0.9 },
    });
    camera = {
      x: camera.x + (point.x - camera.x) * progress,
      y: camera.y + (point.y - camera.y) * progress,
      scale: camera.scale + (point.scale - camera.scale) * progress,
    };
  }

  const entry = spring({
    frame,
    fps,
    durationInFrames: Math.round(0.65 * fps),
    durationRestThreshold: 0.001,
    config: { damping: 200, stiffness: 110, mass: 0.9 },
  });
  const entryOpacity = interpolate(
    frame,
    [0, Math.round(0.25 * fps)],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const entryScale = interpolate(entry, [0, 1], [0.975, 1]);
  const entryY = interpolate(entry, [0, 1], [18, 0]);

  // The bezel gets a dampened camera push; the clip inside gets the full
  // focal-point move, so UI motion in the recording is never doubled.
  const deviceScale = entryScale * (1 + (camera.scale - 1) * 0.35);
  const rotateX = tilt + (camera.y - 0.5) * 1.6;
  const rotateY = (0.5 - camera.x) * 2.2;

  const screenScale = camera.scale;
  const screenX = (0.5 - camera.x) * 100 * (camera.scale - 1) * 1.8;
  const screenY = (0.5 - camera.y) * 100 * (camera.scale - 1) * 1.8;

  const padding = Math.round(width * 0.028);
  const outerRadius = Math.round(width * 0.135);
  const screenRadius = Math.round(width * 0.105);
  const sideButton = {
    position: "absolute" as const,
    width: Math.max(2, Math.round(width * 0.006)),
    background: "linear-gradient(180deg, #3a414d, #161a20)",
    borderRadius: 999,
    boxShadow: "0 0 0 1px rgba(255,255,255,0.04)",
  };

  return (
    <div
      style={{
        width,
        height: Math.round(width * SCREEN_ASPECT),
        position: "relative",
        opacity: entryOpacity,
        transform: `translate3d(0, ${entryY}px, 0) perspective(1800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(${deviceScale})`,
        transformOrigin: "50% 50%",
        willChange: "transform",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          boxSizing: "border-box",
          padding,
          borderRadius: outerRadius,
          background:
            "linear-gradient(145deg, #4a515d 0%, #151a21 28%, #090c10 55%, #2b313a 100%)",
          border: "1px solid rgba(255,255,255,0.16)",
          boxShadow: [
            `0 ${Math.round(width * 0.07)}px ${Math.round(width * 0.16)}px rgba(0,0,0,0.6)`,
            `0 ${Math.round(width * 0.02)}px ${Math.round(width * 0.04)}px rgba(0,0,0,0.5)`,
            "inset 0 1px 0 rgba(255,255,255,0.18)",
            "inset 0 -1px 0 rgba(0,0,0,0.7)",
          ].join(", "),
        }}
      >
        <div
          style={{
            position: "relative",
            width: "100%",
            height: "100%",
            overflow: "hidden",
            borderRadius: screenRadius,
            background: "#000",
            boxShadow:
              "inset 0 0 0 1px rgba(0,0,0,0.9), inset 0 0 24px rgba(0,0,0,0.7)",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              overflow: "hidden",
              transform: `translate3d(${screenX}%, ${screenY}%, 0) scale(${screenScale})`,
              transformOrigin: "50% 50%",
              willChange: "transform",
            }}
          >
            <Video
              src={staticFile(`clips/${clip}`)}
              trimBefore={Math.round(trimStartSec * fps)}
              durationInFrames={Math.max(1, Math.round(durationInFrames))}
              muted
              objectFit="cover"
              style={{ width: "100%", height: "100%", display: "block" }}
            />
          </div>

          {glare ? (
            <div
              style={{
                position: "absolute",
                inset: 0,
                pointerEvents: "none",
                background:
                  "linear-gradient(118deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.06) 18%, transparent 38%, transparent 70%, rgba(255,255,255,0.05) 100%)",
                mixBlendMode: "screen",
                opacity: 0.65,
              }}
            />
          ) : null}

          {island ? (
            <div
              style={{
                position: "absolute",
                top: Math.round(width * 0.018),
                left: "50%",
                width: Math.round(width * 0.26),
                height: Math.round(width * 0.046),
                transform: "translateX(-50%)",
                borderRadius: 999,
                background: "#000",
                border: "1px solid rgba(255,255,255,0.07)",
                boxShadow: "0 1px 2px rgba(0,0,0,0.9)",
              }}
            />
          ) : null}

          {homeIndicator ? (
            <div
              style={{
                position: "absolute",
                bottom: Math.round(width * 0.016),
                left: "50%",
                width: "34%",
                height: Math.max(3, Math.round(width * 0.008)),
                transform: "translateX(-50%)",
                borderRadius: 999,
                background: "rgba(255,255,255,0.62)",
                opacity: 0.7,
              }}
            />
          ) : null}
        </div>

        <div style={{ ...sideButton, left: -4, top: "17%", height: "5%" }} />
        <div style={{ ...sideButton, left: -4, top: "25%", height: "9%" }} />
        <div style={{ ...sideButton, left: -4, top: "36%", height: "9%" }} />
        <div style={{ ...sideButton, right: -4, top: "30%", height: "13%" }} />
      </div>
    </div>
  );
};
