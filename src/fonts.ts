import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadSpaceGrotesk } from "@remotion/google-fonts/SpaceGrotesk";

const inter = loadInter("normal", {
  weights: ["400", "500", "600"],
  subsets: ["latin"],
});

const spaceGrotesk = loadSpaceGrotesk("normal", {
  weights: ["500", "600", "700"],
  subsets: ["latin"],
});

export const fonts = {
  body: inter.fontFamily,
  heading: spaceGrotesk.fontFamily,
} as const;

export const waitForFonts = () =>
  Promise.all([inter.waitUntilDone(), spaceGrotesk.waitUntilDone()]);
