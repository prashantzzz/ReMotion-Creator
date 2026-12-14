import { useCallback, useMemo, useState } from "react";
import { Video } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import {
  Easing,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  CanvasTexture,
  ClampToEdgeWrapping,
  ExtrudeGeometry,
  MeshBasicMaterial,
  MeshStandardMaterial,
  SRGBColorSpace,
  Shape,
  ShapeGeometry,
} from "three";
import clipsJson from "../../config/clips.json";
import type { Orientation, PhoneMotion } from "@/config/launchConfig";

type CinematicPhoneProps = {
  clip: string;
  trimStartSec: number;
  durationInFrames: number;
  playbackRate?: number;
  motion: PhoneMotion;
  orientation: Orientation;
};

type MotionPose = {
  rotateX: number;
  rotateY: number;
  rotateZ: number;
  scale: number;
  offsetX: number;
  offsetY: number;
  offsetZ: number;
};

const makeRoundedRect = (width: number, height: number, radius: number) => {
  const shape = new Shape();
  shape.moveTo(0, radius);
  shape.lineTo(0, height - radius);
  shape.quadraticCurveTo(0, height, radius, height);
  shape.lineTo(width - radius, height);
  shape.quadraticCurveTo(width, height, width, height - radius);
  shape.lineTo(width, radius);
  shape.quadraticCurveTo(width, 0, width - radius, 0);
  shape.lineTo(radius, 0);
  shape.quadraticCurveTo(0, 0, 0, radius);
  return shape;
};

const createGlassSheenTexture = () => {
  const canvas = new OffscreenCanvas(512, 512);
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Could not create glass sheen canvas");
  }
  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, "rgba(255, 255, 255, 0.0)");
  grad.addColorStop(0.28, "rgba(255, 255, 255, 0.02)");
  grad.addColorStop(0.45, "rgba(210, 255, 236, 0.14)");
  grad.addColorStop(0.52, "rgba(255, 255, 255, 0.05)");
  grad.addColorStop(0.75, "rgba(255, 255, 255, 0.0)");
  grad.addColorStop(1, "rgba(53, 214, 154, 0.04)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = ClampToEdgeWrapping;
  texture.wrapT = ClampToEdgeWrapping;
  texture.needsUpdate = true;
  return texture;
};

const PhoneHardware: React.FC<{
  videoTexture: CanvasTexture;
  width: number;
  height: number;
  thickness: number;
  rotateY: number;
}> = ({ videoTexture, width, height, thickness, rotateY }) => {
  const bezel = 0.072;
  const screenWidth = width - bezel * 2;
  const screenHeight = height - bezel * 2;

  const bodyShape = useMemo(
    () => makeRoundedRect(width, height, 0.36),
    [height, width],
  );
  const screenShape = useMemo(
    () => makeRoundedRect(screenWidth, screenHeight, 0.28),
    [screenHeight, screenWidth],
  );
  const cameraBumpShape = useMemo(
    () => makeRoundedRect(1.06, 1.06, 0.24),
    [],
  );

  const bodyGeometry = useMemo(
    () =>
      new ExtrudeGeometry(bodyShape, {
        depth: thickness,
        bevelEnabled: true,
        bevelSegments: 4,
        steps: 1,
        bevelSize: 0.018,
        bevelThickness: 0.022,
        curveSegments: 16,
      }),
    [bodyShape, thickness],
  );
  const screenGeometry = useMemo(
    () => new ShapeGeometry(screenShape, 16),
    [screenShape],
  );
  const cameraBumpGeometry = useMemo(
    () =>
      new ExtrudeGeometry(cameraBumpShape, {
        depth: 0.055,
        bevelEnabled: true,
        bevelSegments: 2,
        steps: 1,
        bevelSize: 0.015,
        bevelThickness: 0.015,
        curveSegments: 10,
      }),
    [cameraBumpShape],
  );

  const fittedVideoTexture = useMemo(() => {
    videoTexture.repeat.set(1 / screenWidth, 1 / screenHeight);
    videoTexture.needsUpdate = true;
    return videoTexture;
  }, [screenHeight, screenWidth, videoTexture]);

  const glassSheenTexture = useMemo(() => {
    const tex = createGlassSheenTexture();
    tex.repeat.set(1 / screenWidth, 1 / screenHeight);
    return tex;
  }, [screenHeight, screenWidth]);

  // Shift the softbox specular sweep subtly as the phone turns in 3D
  glassSheenTexture.offset.set(
    interpolate(rotateY, [-0.8, 0.8], [-0.22, 0.22], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
    0,
  );

  const bodyMaterial = useMemo(
    () =>
      new MeshStandardMaterial({
        color: "#52635a",
        metalness: 0.86,
        roughness: 0.24,
      }),
    [],
  );
  const rearGlassMaterial = useMemo(
    () =>
      new MeshStandardMaterial({
        color: "#0e1512",
        metalness: 0.35,
        roughness: 0.42,
      }),
    [],
  );
  const screenMaterial = useMemo(
    () =>
      new MeshBasicMaterial({
        color: 0xffffff,
        map: fittedVideoTexture,
        toneMapped: false,
      }),
    [fittedVideoTexture],
  );
  const glassSheenMaterial = useMemo(
    () =>
      new MeshBasicMaterial({
        map: glassSheenTexture,
        transparent: true,
        opacity: 0.82,
        depthWrite: false,
        toneMapped: false,
      }),
    [glassSheenTexture],
  );
  const sideButtonMaterial = useMemo(
    () =>
      new MeshStandardMaterial({
        color: "#8b9d93",
        metalness: 0.88,
        roughness: 0.18,
      }),
    [],
  );
  const lensHousingMaterial = useMemo(
    () =>
      new MeshStandardMaterial({
        color: "#070b09",
        metalness: 0.9,
        roughness: 0.16,
      }),
    [],
  );
  const frontLensMaterial = useMemo(
    () => new MeshBasicMaterial({ color: "#050907" }),
    [],
  );

  const screenX = -screenWidth / 2;
  const screenY = -screenHeight / 2;

  return (
    <group>
      {/* Brushed titanium/slate chassis */}
      <mesh
        geometry={bodyGeometry}
        material={bodyMaterial}
        position={[-width / 2, -height / 2, 0]}
        castShadow
        receiveShadow
      />

      {/* Matte rear glass panel & camera bump so side/yaw swings read as real hardware */}
      <mesh
        geometry={screenGeometry}
        material={rearGlassMaterial}
        position={[screenX, screenY, -0.024]}
        rotation={[0, Math.PI, 0]}
      />
      <group position={[-width / 2 + 0.24, height / 2 - 1.32, -0.075]}>
        <mesh
          geometry={cameraBumpGeometry}
          material={bodyMaterial}
          rotation={[0, Math.PI, 0]}
          position={[1.06, 0, 0.055]}
        />
        {[
          [0.32, 0.74],
          [0.32, 0.3],
          [0.74, 0.52],
        ].map(([lx, ly], idx) => (
          <mesh
            key={`lens-${idx}`}
            material={lensHousingMaterial}
            position={[lx, ly, -0.015]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <cylinderGeometry args={[0.17, 0.17, 0.035, 24]} />
          </mesh>
        ))}
      </group>

      {/* Active OLED display */}
      <mesh
        geometry={screenGeometry}
        material={screenMaterial}
        position={[screenX, screenY, thickness + 0.025]}
      />

      {/* Moving studio glass sheen */}
      <mesh
        geometry={screenGeometry}
        material={glassSheenMaterial}
        position={[screenX, screenY, thickness + 0.031]}
      />

      {/* Side hardware buttons */}
      <mesh
        material={sideButtonMaterial}
        position={[-width / 2 - 0.018, 1.35, thickness * 0.5]}
      >
        <boxGeometry args={[0.05, 0.24, 0.095]} />
      </mesh>
      <mesh
        material={sideButtonMaterial}
        position={[-width / 2 - 0.018, 0.78, thickness * 0.5]}
      >
        <boxGeometry args={[0.05, 0.48, 0.095]} />
      </mesh>
      <mesh
        material={sideButtonMaterial}
        position={[-width / 2 - 0.018, 0.18, thickness * 0.5]}
      >
        <boxGeometry args={[0.05, 0.48, 0.095]} />
      </mesh>
      <mesh
        material={sideButtonMaterial}
        position={[width / 2 + 0.018, 0.62, thickness * 0.5]}
      >
        <boxGeometry args={[0.05, 0.56, 0.095]} />
      </mesh>

      {/* Punch-hole front camera */}
      <mesh
        material={frontLensMaterial}
        position={[0, height / 2 - 0.14, thickness + 0.033]}
      >
        <circleGeometry args={[0.045, 24]} />
      </mesh>
    </group>
  );
};

const computeMotionPose = (
  motion: PhoneMotion,
  frame: number,
  fps: number,
  durationInFrames: number,
): MotionPose => {
  const t = Math.min(1, Math.max(0, frame / Math.max(1, durationInFrames)));
  const entry = spring({
    frame,
    fps,
    durationInFrames: Math.round(0.95 * fps),
    config: { damping: 20, stiffness: 86, mass: 1.15 },
  });
  const breathY = Math.sin(frame / (fps * 1.7)) * 0.035;
  const breathRot = Math.sin(frame / (fps * 1.9)) * 0.015;

  const smooth = (
    input: number[],
    output: number[],
    easing = Easing.inOut(Easing.cubic),
  ) =>
    interpolate(t, input, output, {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing,
    });

  switch (motion) {
    case "arrival": {
      // Dramatic swing-in from angled left profile to hero pose + subtle push-in as Home settles
      const swingY = interpolate(entry, [0, 0.72, 1], [-0.82, 0.09, -0.06]);
      const glideY = smooth([0.22, 0.62, 1], [0, 0.14, 0.04]);
      return {
        rotateY: swingY + glideY + breathRot,
        rotateX: interpolate(entry, [0, 1], [0.22, 0.035]) + smooth([0.25, 1], [0, -0.02]),
        rotateZ: interpolate(entry, [0, 1], [-0.075, -0.015]) + smooth([0.3, 1], [0, 0.025]),
        scale: interpolate(entry, [0, 1], [0.82, 0.98]) * smooth([0, 0.45, 1], [0.98, 1.06, 1.02]),
        offsetX: interpolate(entry, [0, 1], [-0.62, 0]) + smooth([0.3, 1], [0, 0.08]),
        offsetY: interpolate(entry, [0, 1], [0.32, 0]) + breathY,
        offsetZ: interpolate(entry, [0, 1], [-1.2, 0]),
      };
    }

    case "push-in": {
      // Pushes into Set 2 (0 -> 0.60), then pops back at Set 2 check / Rest modal bloom (~0.62 = 2.85s)
      const pop = spring({
        frame: frame - Math.round(durationInFrames * 0.62),
        fps,
        durationInFrames: Math.round(0.62 * fps),
        config: { damping: 18, stiffness: 125, mass: 0.92 },
      });
      return {
        rotateY:
          interpolate(entry, [0, 1], [0.48, 0.18]) +
          smooth([0.1, 0.58, 1], [0, -0.06, -0.18]) +
          interpolate(pop, [0, 1], [0, -0.06]) +
          breathRot,
        rotateX:
          interpolate(entry, [0, 1], [0.14, 0.02]) +
          smooth([0.15, 0.58, 1], [0, -0.04, 0.03]),
        rotateZ: smooth([0, 0.58, 1], [-0.035, 0.02, -0.015]),
        scale:
          interpolate(entry, [0, 1], [0.9, 1.0]) *
          (smooth([0, 0.58], [0.97, 1.13], Easing.out(Easing.cubic)) -
            interpolate(pop, [0, 1], [0, 0.11])),
        offsetX: interpolate(entry, [0, 1], [0.3, 0]) + smooth([0.58, 1], [0, -0.12]),
        offsetY:
          smooth([0, 0.58], [0, 0.24], Easing.out(Easing.cubic)) -
          interpolate(pop, [0, 1], [0, 0.26]) +
          breathY,
        offsetZ: smooth([0, 0.58, 1], [0, 0.45, 0.05]),
      };
    }

    case "orbit": {
      // Controlled arc orbit (-30deg -> +24deg -> +8deg) across the Squat 3D animation & Muscles switch
      return {
        rotateY: smooth([0, 0.56, 1], [-0.52, 0.42, 0.14]) + breathRot,
        rotateX: smooth([0, 0.5, 1], [0.14, -0.06, 0.04]),
        rotateZ: smooth([0, 0.5, 1], [0.04, -0.035, 0.01]),
        scale:
          interpolate(entry, [0, 1], [0.92, 1.0]) *
          smooth([0, 0.52, 1], [0.98, 1.05, 1.01]),
        offsetX: smooth([0, 0.55, 1], [-0.18, 0.16, 0.04]),
        offsetY: breathY,
        offsetZ: smooth([0, 0.5, 1], [-0.1, 0.22, 0]),
      };
    }

    case "reverse-orbit": {
      // Dramatic low-angle tilt-up + reverse arc for the Muscle Heatmap
      return {
        rotateY: smooth([0, 0.55, 1], [0.48, -0.34, -0.1]) + breathRot,
        rotateX: smooth([0, 0.48, 1], [0.28, 0.03, 0.06]),
        rotateZ: smooth([0, 0.55, 1], [-0.045, 0.03, 0.005]),
        scale:
          interpolate(entry, [0, 1], [0.92, 1.0]) *
          smooth([0, 0.5, 1], [0.96, 1.07, 1.02]),
        offsetX: smooth([0, 0.6, 1], [0.22, -0.14, -0.04]),
        offsetY: smooth([0, 0.5, 1], [-0.22, 0.06, 0]) + breathY,
        offsetZ: smooth([0, 0.5, 1], [-0.15, 0.25, 0.05]),
      };
    }

    case "hero-pop": {
      // Crisp celebratory drop & forward pop for the ~1.9s Workout Complete shareable card
      return {
        rotateY:
          interpolate(entry, [0, 0.72, 1], [-0.42, 0.08, 0.0]) + breathRot,
        rotateX: interpolate(entry, [0, 1], [0.16, 0.02]),
        rotateZ: interpolate(entry, [0, 1], [-0.04, 0.0]),
        scale:
          interpolate(entry, [0, 0.7, 1], [0.86, 1.05, 1.0]) *
          smooth([0.3, 1], [1.0, 1.03]),
        offsetX: interpolate(entry, [0, 1], [-0.22, 0]),
        offsetY: interpolate(entry, [0, 1], [0.18, 0]) + breathY,
        offsetZ: interpolate(entry, [0, 0.7, 1], [-0.5, 0.25, 0.1]),
      };
    }

    case "tab-sweep":
    default: {
      // 3-beat rhythmic sweep synchronized with Body -> Records -> Strength -> Volume tabs
      return {
        rotateY: smooth([0, 0.3, 0.65, 1], [0.36, -0.34, 0.24, -0.04]) + breathRot,
        rotateX: smooth([0, 0.35, 0.7, 1], [0.12, -0.04, 0.06, 0.02]),
        rotateZ: smooth([0, 0.35, 0.7, 1], [-0.04, 0.035, -0.025, 0]),
        scale:
          interpolate(entry, [0, 1], [0.92, 1.0]) *
          smooth([0, 0.45, 0.8, 1], [0.98, 1.05, 1.07, 0.99]),
        offsetX: smooth([0, 0.35, 0.7, 1], [0.16, -0.16, 0.12, 0]),
        offsetY: breathY,
        offsetZ: smooth([0, 0.5, 1], [0, 0.22, -0.1]),
      };
    }
  }
};

const PhoneScene: React.FC<CinematicPhoneProps> = ({
  clip,
  trimStartSec,
  durationInFrames,
  playbackRate = 1,
  motion,
  orientation,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { advance, invalidate } = useThree();
  const clipMetadata = clipsJson.clips.find((item) => item.file === clip);

  if (!clipMetadata) {
    throw new Error(`Missing normalized clip metadata for ${clip}`);
  }

  const [videoState] = useState(() => {
    const canvas = new OffscreenCanvas(clipMetadata.width, clipMetadata.height);
    const context = canvas.getContext("2d");
    if (!context) {
      throw new Error("Could not create the phone screen texture canvas");
    }
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    texture.generateMipmaps = true;
    return { canvas, context, texture };
  });

  const onVideoFrame = useCallback(
    (videoFrame: CanvasImageSource) => {
      videoState.context.drawImage(
        videoFrame,
        0,
        0,
        videoState.canvas.width,
        videoState.canvas.height,
      );
      videoState.texture.needsUpdate = true;
      advance(performance.now());
      invalidate();
    },
    [advance, invalidate, videoState],
  );

  const pose = computeMotionPose(motion, frame, fps, durationInFrames);
  const vertical = orientation === "vertical";
  const baseScale = vertical ? 0.67 : 0.9;
  const worldX = vertical ? 0 : 2.95;
  const worldY = vertical ? -0.44 : -0.02;

  const phoneWidth = 2.88;
  const phoneHeight = phoneWidth * (clipMetadata.height / clipMetadata.width);
  const thickness = 0.175;
  const trimBeforeFrames = Math.round(trimStartSec * fps);
  const maxSourceFrames = Math.max(
    1,
    Math.floor((clipMetadata.durationSec - trimStartSec) * fps),
  );
  const videoDurationInFrames =
    playbackRate < 1
      ? maxSourceFrames
      : Math.min(durationInFrames, maxSourceFrames);

  return (
    <>
      <Video
        src={staticFile(`clips/${clip}`)}
        trimBefore={trimBeforeFrames}
        durationInFrames={videoDurationInFrames}
        playbackRate={playbackRate}
        muted
        headless
        onVideoFrame={onVideoFrame}
      />

      {/* Commercial studio lighting + crisp titanium & emerald rim lights */}
      <ambientLight intensity={0.74} />
      <directionalLight intensity={2.9} position={[-4.5, 6, 9]} color="#ffffff" />
      <directionalLight intensity={3.8} position={[5.5, 2.5, -3.5]} color="#35D69A" />
      <directionalLight intensity={2.2} position={[-6.0, 1.5, -2.0]} color="#c4dfd2" />
      <pointLight color="#b8f5dc" intensity={4.6} distance={16} position={[-4.5, 4.5, -2.5]} />
      <pointLight color="#35D69A" intensity={5.4} distance={16} position={[4, 0.5, 4.5]} />
      <pointLight color="#d8c29d" intensity={1.6} distance={12} position={[-4, -3, 5]} />

      <group
        position={[worldX + pose.offsetX, worldY + pose.offsetY, pose.offsetZ]}
        scale={baseScale * pose.scale}
        rotation={[pose.rotateX, pose.rotateY, pose.rotateZ]}
      >
        <PhoneHardware
          videoTexture={videoState.texture}
          width={phoneWidth}
          height={phoneHeight}
          thickness={thickness}
          rotateY={pose.rotateY}
        />
      </group>
    </>
  );
};

export const CinematicPhone: React.FC<CinematicPhoneProps> = (props) => {
  const { width, height } = useVideoConfig();

  return (
    <ThreeCanvas
      name="3D phone with recorded app screen"
      width={width}
      height={height}
      camera={{ fov: 28, position: [0, 0, 13.0], near: 0.1, far: 100 }}
      gl={{ alpha: true, antialias: true }}
      style={{ position: "absolute", inset: 0, background: "transparent" }}
    >
      <PhoneScene {...props} />
    </ThreeCanvas>
  );
};
