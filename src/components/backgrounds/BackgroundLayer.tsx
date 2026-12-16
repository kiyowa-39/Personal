import { useEffect, useState } from "react";
import { LoadingIndicator } from "../status/LoadingIndicator";
import type { Background } from "../../types";
import { assetUrl } from "../../utils/assetPath";
import { preloadImage } from "../../utils/imagePreload";

const FADE_DURATION_MS = 700;
const PRELOAD_DELAY_MS = 1000;

interface ShownLayer {
  key: string;
  /** Null means the image failed to load or is missing, so a gradient is drawn instead. */
  image: string | null;
}

interface BackgroundLayerProps {
  background: Background | null;
  /** Other backgrounds worth loading in advance, such as the rest of the current location. */
  preloadPaths?: string[];
}

/** Full-screen background. A new image is loaded first, then faded in over the old one. */
export function BackgroundLayer({ background, preloadPaths = [] }: BackgroundLayerProps) {
  const [layers, setLayers] = useState<ShownLayer[]>([]);
  const backgroundId = background?.id ?? "none";
  const imagePath = background?.image ?? null;

  useEffect(() => {
    let cancelled = false;
    const loading = imagePath ? preloadImage(imagePath) : Promise.resolve(false);

    loading.then((loaded) => {
      if (cancelled) return;
      const incoming: ShownLayer = { key: backgroundId, image: loaded ? imagePath : null };
      setLayers((current) =>
        current[current.length - 1]?.key === incoming.key ? current : [...current.slice(-1), incoming],
      );
    });
    return () => {
      cancelled = true;
    };
  }, [backgroundId, imagePath]);

  // Once the fade has finished, the layer underneath is no longer needed.
  useEffect(() => {
    if (layers.length < 2) return;
    const timer = window.setTimeout(() => setLayers((current) => current.slice(-1)), FADE_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [layers]);

  const preloadKey = preloadPaths.join("|");
  useEffect(() => {
    const timer = window.setTimeout(() => {
      preloadKey.split("|").filter(Boolean).forEach((path) => void preloadImage(path));
    }, PRELOAD_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [preloadKey]);

  return (
    <div className="background-layer" aria-hidden="true">
      {layers.length === 0 && <LoadingIndicator />}
      {layers.map((layer) => (
        <div
          key={layer.key}
          className={`background-layer__image ${layer.image ? "" : "background-layer__image--fallback"}`}
          style={layer.image ? { backgroundImage: `url("${assetUrl(layer.image)}")` } : undefined}
        />
      ))}
    </div>
  );
}
