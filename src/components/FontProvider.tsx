import { useEffect, useState, type ReactNode } from "react";
import { cancelRender, continueRender, delayRender } from "remotion";
import { waitForFonts } from "@/fonts";

/**
 * Holds the render until the brand fonts are loaded, so measureText() in
 * CaptionOverlay never caches fallback-font measurements.
 */
export const FontProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("Loading brand fonts"));

  useEffect(() => {
    let cancelled = false;

    waitForFonts()
      .then(() => {
        if (cancelled) {
          return;
        }
        setReady(true);
        continueRender(handle);
      })
      .catch((error: unknown) => {
        cancelRender(
          error instanceof Error ? error : new Error(String(error)),
        );
      });

    return () => {
      cancelled = true;
    };
  }, [handle]);

  if (!ready) {
    return null;
  }

  return <>{children}</>;
};
