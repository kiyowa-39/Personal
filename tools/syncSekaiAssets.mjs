import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const requestedManifest = process.argv[2] ?? "tools/sekai-assets.json";
const manifestPath = path.resolve(root, requestedManifest);
if (!manifestPath.startsWith(path.join(root, "tools") + path.sep)) {
  throw new Error("Asset manifests must be stored inside the tools/ directory.");
}
const allowedHosts = new Set([
  "sekai-stories.pages.dev",
  "storage.sekai.best",
  "sekai.best",
  "fansekai.fandom.com",
  "static.wikia.nocookie.net",
  "raw.githubusercontent.com",
  "sekai-res.dnaroma.eu",
  "minio.dnaroma.eu",
  "pjsk.moe",
  "pack.skowt.cc",
]);

const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
if (!Array.isArray(manifest.assets) || manifest.assets.length === 0) {
  throw new Error("The asset manifest must contain at least one asset.");
}

let downloaded = 0;
const cardMasterDataByRegion = new Map();
for (const item of manifest.assets) {
  if (!item.id || !item.category || !item.destination || (!item.source && !item.sources && !item.cardId)) {
    throw new Error(`Asset entry needs id/category/destination and either source or cardId: ${JSON.stringify(item)}`);
  }

  let sourceUrls = item.sources ?? (item.source ? [item.source] : []);
  if (!Array.isArray(sourceUrls)) throw new Error(`${item.id}: sources must be an array of direct image URLs`);
  if (item.cardId !== undefined) {
    const region = item.region ?? "jp";
    const variant = item.variant ?? "normal";
    if (!["jp", "en"].includes(region)) throw new Error(`${item.id}: region must be jp or en`);
    if (!["normal", "after_training"].includes(variant)) {
      throw new Error(`${item.id}: variant must be normal or after_training`);
    }
    if (!Number.isInteger(Number(item.cardId)) || Number(item.cardId) <= 0) {
      throw new Error(`${item.id}: cardId must be a positive integer`);
    }
    if (!cardMasterDataByRegion.has(region)) {
      const masterRepository = region === "jp" ? "sekai-master-db-diff" : "sekai-master-db-en-diff";
      const masterResponse = await fetch(
        `https://raw.githubusercontent.com/Sekai-World/${masterRepository}/main/cards.json`,
        { signal: AbortSignal.timeout(30000) },
      );
      if (!masterResponse.ok) throw new Error(`Could not load ${region.toUpperCase()} card master data: HTTP ${masterResponse.status}`);
      const rows = await masterResponse.json();
      if (!Array.isArray(rows)) throw new Error(`${region.toUpperCase()} card master data was not an array`);
      cardMasterDataByRegion.set(region, rows);
    }
    const card = cardMasterDataByRegion.get(region).find((entry) => String(entry.id) === String(item.cardId));
    if (!card?.assetbundleName || !/^[a-zA-Z0-9_-]+$/.test(card.assetbundleName)) {
      throw new Error(`${item.id}: card id ${item.cardId} has no valid assetbundleName in master data`);
    }
    sourceUrls = [
      `https://storage.sekai.best/sekai-${region}-assets/character/member/${encodeURIComponent(card.assetbundleName)}/card_${variant}.webp`,
    ];
    // Optional lower-resolution icon mirror. This is deliberately opt-in so a thumbnail
    // never silently replaces the full card illustration.
    if (item.allowThumbnailFallback === true) {
      const suffix = variant === "normal" ? "normal" : "after_training";
      sourceUrls.push(`https://sekai-res.dnaroma.eu/sekai-assets/thumbnail/chara_rip/${encodeURIComponent(card.assetbundleName)}_${suffix}.png`);
      sourceUrls.push(`https://minio.dnaroma.eu/sekai-assets/thumbnail/chara_rip/${encodeURIComponent(card.assetbundleName)}_${suffix}.png`);
    }
  }

  if (sourceUrls.length === 0) throw new Error(`${item.id}: no source URLs were provided`);
  const approvedSources = sourceUrls.map((sourceUrl) => {
    const source = new URL(sourceUrl);
    if (source.protocol !== "https:" || source.port || source.username || source.password || !allowedHosts.has(source.hostname)) {
      throw new Error(`Unapproved asset source for ${item.id}: ${source.href}`);
    }
    return source;
  });

  const destination = path.resolve(root, "public", "assets", item.destination);
  const assetsRoot = path.resolve(root, "public", "assets") + path.sep;
  if (!destination.startsWith(assetsRoot)) {
    throw new Error(`Destination escapes public/assets: ${item.destination}`);
  }

  let bytes;
  let successfulSource;
  let lastError;
  for (const source of approvedSources) {
    try {
      const response = await fetch(source, {
        headers: { "User-Agent": "SekaiPortfolioAssetSync/1.1" },
        signal: AbortSignal.timeout(30000),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const finalUrl = new URL(response.url);
      if (finalUrl.protocol !== "https:" || finalUrl.port || finalUrl.username || finalUrl.password || !allowedHosts.has(finalUrl.hostname)) {
        throw new Error(`redirected to an unapproved source: ${finalUrl.href}`);
      }
      const contentType = response.headers.get("content-type") ?? "";
      if (!contentType.startsWith("image/")) {
        throw new Error(`expected an image, received ${contentType || "unknown content type"}`);
      }
      const candidateBytes = Buffer.from(await response.arrayBuffer());
      if (!looksLikeImage(candidateBytes, contentType)) {
        throw new Error(`response did not contain a recognised image payload (${contentType})`);
      }
      bytes = candidateBytes;
      successfulSource = finalUrl.href;
      break;
    } catch (error) {
      lastError = error;
      console.warn(`Source unavailable for ${item.id}: ${source.href} (${error.message})`);
    }
  }
  if (!bytes) {
    throw new Error(`${item.id}: all ${approvedSources.length} source(s) failed. Last error: ${lastError?.message ?? "unknown error"}`);
  }

  await mkdir(path.dirname(destination), { recursive: true });
  await writeFile(destination, bytes);
  downloaded += 1;
  console.log(`Downloaded ${item.id} -> ${path.relative(root, destination)} (${bytes.length.toLocaleString()} bytes) from ${successfulSource}`);
}

console.log(`Finished: ${downloaded} source image(s) saved locally.`);

function looksLikeImage(bytes, contentType) {
  if (bytes.length < 128) return false;
  if (bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return true;
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return true;
  if (bytes.subarray(0, 4).toString("ascii") === "RIFF" && bytes.subarray(8, 12).toString("ascii") === "WEBP") return true;
  if (bytes.subarray(0, 6).toString("ascii").startsWith("GIF8")) return true;
  if (contentType.includes("svg")) {
    const prefix = bytes.subarray(0, 512).toString("utf8").trimStart();
    return prefix.startsWith("<svg") || (prefix.startsWith("<?xml") && prefix.includes("<svg"));
  }
  return false;
}
