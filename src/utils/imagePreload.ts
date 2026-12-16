import { assetUrl } from "./assetPath";

const preloadCache = new Map<string, Promise<boolean>>();

/** Resolves true when the image loaded, false when it failed. Results are cached per path. */
export function preloadImage(path: string): Promise<boolean> {
  const cached = preloadCache.get(path);
  if (cached) return cached;

  const loading = new Promise<boolean>((resolve) => {
    const image = new Image();
    image.onload = () => resolve(true);
    image.onerror = () => resolve(false);
    image.src = assetUrl(path);
  });
  preloadCache.set(path, loading);
  return loading;
}
