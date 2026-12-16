/** Turns a path stored in the data files ("assets/...") into a URL that works under any base path. */
export function assetUrl(path: string): string {
  return `${import.meta.env.BASE_URL}${path.replace(/^\/+/, "")}`;
}
