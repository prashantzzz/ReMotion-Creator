import {
  Composition,
  Still,
  type CalculateMetadataFunction,
} from "remotion";
import { FPS, getTotalDurationInFrames } from "@/config/launchConfig";
import video from "@/config/video.json";
import {
  PlayFeatureGraphic,
  VerticalThumbnail,
  YouTubeThumbnail,
} from "@/components/YouTubeThumbnail";
import {
  LaunchComposition,
  type LaunchCompositionProps,
} from "@/scenes/LaunchComposition";

const calculateLaunchMetadata: CalculateMetadataFunction<
  LaunchCompositionProps
> = () => ({
  durationInFrames: getTotalDurationInFrames(),
});

export const RemotionRoot: React.FC = () => {
  const durationInFrames = getTotalDurationInFrames();

  return (
    <>
      <Composition
        id="LaunchVertical"
        component={LaunchComposition}
        durationInFrames={durationInFrames}
        fps={FPS}
        width={video.vertical.width}
        height={video.vertical.height}
        defaultProps={{ orientation: "vertical" } satisfies LaunchCompositionProps}
        calculateMetadata={calculateLaunchMetadata}
      />
      <Composition
        id="LaunchLandscape"
        component={LaunchComposition}
        durationInFrames={durationInFrames}
        fps={FPS}
        width={video.landscape.width}
        height={video.landscape.height}
        defaultProps={{ orientation: "landscape" } satisfies LaunchCompositionProps}
        calculateMetadata={calculateLaunchMetadata}
      />
      <Still
        id="YouTubeThumbnail"
        component={YouTubeThumbnail}
        width={1280}
        height={720}
      />
      <Still
        id="VerticalThumbnail"
        component={VerticalThumbnail}
        width={1080}
        height={1920}
      />
      <Still
        id="PlayFeatureGraphic"
        component={PlayFeatureGraphic}
        width={1024}
        height={500}
      />
    </>
  );
};
