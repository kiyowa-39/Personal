// Generates the original placeholder artwork in public/assets (simple SVG scenes and chibi sprites).
// Replace the files with your own art at any time; the data files only reference file paths.
import { mkdirSync, writeFileSync } from "node:fs";

const outputRoot = new URL("../public/assets/", import.meta.url).pathname;
for (const folder of ["characters", "backgrounds", "events", "cards", "banners", "thumbnails"]) mkdirSync(`${outputRoot}${folder}`, { recursive: true });
const write = (path, content) => writeFileSync(`${outputRoot}${path}`, content);

// ---------- character sprites (200 x 360) ----------
function hairBack(style, color) {
  if (style === "long") return `<path d="M42 100 Q40 190 56 205 L144 205 Q160 190 158 100 Z" fill="${color}"/>`;
  if (style === "twin") return `<ellipse cx="34" cy="150" rx="17" ry="52" fill="${color}"/><ellipse cx="166" cy="150" rx="17" ry="52" fill="${color}"/>`;
  if (style === "pony") return `<ellipse cx="160" cy="140" rx="16" ry="48" fill="${color}"/>`;
  return "";
}

function sprite({ hair, hairStyle, uniform, eyes }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 360">
  <ellipse cx="100" cy="350" rx="48" ry="8" fill="#000" opacity=".15"/>
  ${hairBack(hairStyle, hair)}
  <rect x="78" y="262" width="16" height="72" rx="7" fill="#f6d9c4"/><rect x="106" y="262" width="16" height="72" rx="7" fill="#f6d9c4"/>
  <rect x="72" y="326" width="28" height="16" rx="8" fill="#3a2f3d"/><rect x="100" y="326" width="28" height="16" rx="8" fill="#3a2f3d"/>
  <path d="M62 214 Q100 200 138 214 L146 280 L54 280 Z" fill="${uniform}"/>
  <path d="M86 206 L100 232 L114 206 Z" fill="#fff"/><path d="M96 218 L104 218 L108 250 L100 256 L92 250 Z" fill="#e0476f"/>
  <rect x="44" y="216" width="14" height="52" rx="7" fill="${uniform}"/><rect x="142" y="216" width="14" height="52" rx="7" fill="${uniform}"/>
  <circle cx="51" cy="270" r="8" fill="#f6d9c4"/><circle cx="149" cy="270" r="8" fill="#f6d9c4"/>
  <ellipse cx="100" cy="130" rx="62" ry="58" fill="#f9e2d0"/>
  <path d="M38 126 Q40 58 100 54 Q160 58 162 126 Q150 92 118 88 Q96 104 62 94 Q46 104 38 126 Z" fill="${hair}"/>
  <ellipse cx="76" cy="136" rx="9" ry="12" fill="${eyes}"/><ellipse cx="124" cy="136" rx="9" ry="12" fill="${eyes}"/>
  <circle cx="79" cy="132" r="3.5" fill="#fff"/><circle cx="127" cy="132" r="3.5" fill="#fff"/>
  <ellipse cx="62" cy="156" rx="9" ry="5" fill="#ff9fb0" opacity=".6"/><ellipse cx="138" cy="156" rx="9" ry="5" fill="#ff9fb0" opacity=".6"/>
  <path d="M92 158 Q100 166 108 158" stroke="#b5564a" stroke-width="3" fill="none" stroke-linecap="round"/>
</svg>`;
}

const characters = {
  mika: { hair: "#f0708f", hairStyle: "twin", uniform: "#8a93b8", eyes: "#c2335c" },
  rin: { hair: "#232235", hairStyle: "long", uniform: "#6e7597", eyes: "#4a4a78" },
  sora: { hair: "#c9ccd6", hairStyle: "long", uniform: "#7a82a6", eyes: "#6f7f9c" },
  hana: { hair: "#e8c15a", hairStyle: "pony", uniform: "#9aa3c4", eyes: "#b07a1f" },
  kei: { hair: "#7a5238", hairStyle: "short", uniform: "#5f6891", eyes: "#4d3424" },
  yuu: { hair: "#9b6fd6", hairStyle: "twin", uniform: "#8d86c0", eyes: "#6b3fb0" },
};
for (const [name, options] of Object.entries(characters)) write(`characters/${name}.svg`, sprite(options));

// ---------- backgrounds (1920 x 1080) ----------
const frame = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice">${inner}</svg>`;

const windows = (x, y, cols, rows, w, h, gap, fill) =>
  Array.from({ length: cols * rows }, (_, i) => `<rect x="${x + (i % cols) * (w + gap)}" y="${y + Math.floor(i / cols) * (h + gap)}" width="${w}" height="${h}" fill="${fill}"/>`).join("");

const tree = (x, base, size, leaf, trunk) => `
  <rect x="${x - size * 0.06}" y="${base - size * 0.55}" width="${size * 0.12}" height="${size * 0.55}" fill="${trunk}"/>
  <circle cx="${x}" cy="${base - size * 0.7}" r="${size * 0.38}" fill="${leaf}"/>
  <circle cx="${x - size * 0.28}" cy="${base - size * 0.55}" r="${size * 0.28}" fill="${leaf}"/>
  <circle cx="${x + size * 0.3}" cy="${base - size * 0.56}" r="${size * 0.26}" fill="${leaf}"/>`;

function courtyard({ skyTop, skyBottom, wall, glass, ground, grass, leaf, trunk }) {
  return frame(`
  <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${skyTop}"/><stop offset="1" stop-color="${skyBottom}"/></linearGradient></defs>
  <rect width="1920" height="1080" fill="url(#sky)"/>
  <rect x="0" y="40" width="1920" height="470" fill="${wall}"/>
  ${windows(60, 90, 14, 3, 100, 100, 30, glass)}
  <rect x="0" y="500" width="1920" height="70" fill="${grass}"/>
  <rect x="0" y="560" width="1920" height="520" fill="${ground}"/>
  ${Array.from({ length: 9 }, (_, i) => `<line x1="${i * 240}" y1="560" x2="${960 + (i - 4) * 520}" y2="1080" stroke="#000" stroke-opacity=".07" stroke-width="3"/>`).join("")}
  ${tree(1350, 640, 760, leaf, trunk)}
  ${tree(120, 560, 420, leaf, trunk)}
  <rect x="1620" y="610" width="260" height="46" rx="12" fill="#b5834f"/><rect x="1640" y="656" width="14" height="36" fill="#6d4b2a"/><rect x="1846" y="656" width="14" height="36" fill="#6d4b2a"/>`);
}

write("backgrounds/school_courtyard_day.svg", courtyard({ skyTop: "#7fc8f0", skyBottom: "#d9f0fb", wall: "#d8c2b0", glass: "#7fa9d4", ground: "#e8d2bc", grass: "#6cb27b", leaf: "#3f9b57", trunk: "#7b5233" }));
write("backgrounds/school_courtyard_sunset.svg", courtyard({ skyTop: "#f27d6d", skyBottom: "#ffd69a", wall: "#c59a8c", glass: "#f3b46f", ground: "#d6aa93", grass: "#7a9a6a", leaf: "#5c7f4f", trunk: "#5b3a28" }));

write("backgrounds/school_hallway.svg", frame(`
  <rect width="1920" height="1080" fill="#e9e3d6"/>
  <polygon points="0,0 560,230 560,850 0,1080" fill="#cfc7b6"/><polygon points="1920,0 1360,230 1360,850 1920,1080" fill="#cfc7b6"/>
  <rect x="560" y="230" width="800" height="620" fill="#f4efe3"/>
  <polygon points="0,1080 560,850 1360,850 1920,1080" fill="#c9a77d"/>
  <polygon points="0,0 560,230 1360,230 1920,0" fill="#f7f3ea"/>
  ${Array.from({ length: 4 }, (_, i) => `<polygon points="${40 + i * 120},${200 + i * 40} ${140 + i * 120},${230 + i * 40} ${140 + i * 120},${780 - i * 20} ${40 + i * 120},${860 - i * 40}" fill="#5c7fb0"/>`).join("")}
  <rect x="700" y="330" width="520" height="420" fill="#9fc6e6"/><rect x="700" y="330" width="520" height="420" fill="none" stroke="#fff" stroke-width="12"/>`));

write("backgrounds/classroom.svg", frame(`
  <rect width="1920" height="1080" fill="#efe6d2"/><rect y="760" width="1920" height="320" fill="#b88f60"/>
  <rect x="420" y="170" width="1080" height="400" rx="10" fill="#2f5a46" stroke="#a37a4c" stroke-width="22"/>
  <rect x="1620" y="120" width="240" height="440" fill="#9fc6e6" stroke="#fff" stroke-width="12"/>
  ${Array.from({ length: 4 }, (_, i) => `<rect x="${180 + i * 440}" y="660" width="260" height="30" fill="#a97d4d"/><rect x="${200 + i * 440}" y="690" width="14" height="140" fill="#6d4b2a"/><rect x="${416 + i * 440}" y="690" width="14" height="140" fill="#6d4b2a"/>`).join("")}`));

write("backgrounds/street.svg", frame(`
  <rect width="1920" height="1080" fill="#a6d8f0"/>
  ${[0, 520, 1040, 1500].map((x, i) => `<rect x="${x}" y="${180 + (i % 2) * 80}" width="${380 + (i % 2) * 40}" height="${480 - (i % 2) * 80}" fill="${["#d9b9a2", "#b9c6d9", "#e0d2a8", "#c9b0c9"][i]}"/>${windows(x + 30, 220 + (i % 2) * 80, 4, 4, 60, 60, 30, "#6f93bf")}`).join("")}
  <rect y="660" width="1920" height="420" fill="#6c7280"/><rect y="640" width="1920" height="40" fill="#cfcfcf"/>
  ${Array.from({ length: 8 }, (_, i) => `<rect x="${60 + i * 250}" y="880" width="130" height="16" fill="#f2f2f2"/>`).join("")}`));

write("backgrounds/park.svg", frame(`
  <rect width="1920" height="1080" fill="#bfe6f5"/><rect y="520" width="1920" height="560" fill="#7fc48a"/>
  <ellipse cx="520" cy="820" rx="440" ry="120" fill="#6fb6d9"/>
  <path d="M1100 1080 Q1300 800 1920 760 L1920 880 Q1500 900 1400 1080 Z" fill="#e3cfa6"/>
  ${tree(1500, 620, 620, "#3f9b57", "#7b5233")}${tree(240, 580, 520, "#4aa862", "#7b5233")}${tree(900, 560, 420, "#58b56d", "#7b5233")}`));

write("backgrounds/cafe.svg", frame(`
  <rect width="1920" height="1080" fill="#e8cfae"/><rect y="800" width="1920" height="280" fill="#7a5233"/>
  <rect x="160" y="150" width="620" height="460" fill="#a9d2e8" stroke="#6d4b2a" stroke-width="22"/>
  ${[700, 1050, 1400].map((x) => `<circle cx="${x}" cy="130" r="40" fill="#ffd877"/><rect x="${x - 2}" y="0" width="4" height="100" fill="#4a3a2a"/>`).join("")}
  <rect x="1000" y="560" width="760" height="260" rx="20" fill="#8b5e3c"/>
  ${[1160, 1480].map((x) => `<ellipse cx="${x}" cy="900" rx="140" ry="40" fill="#5d3a22"/><rect x="${x - 12}" y="760" width="24" height="140" fill="#5d3a22"/>`).join("")}`));

// ---------- event banners (480 x 170) ----------
const banner = (a, b, label) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 170" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="480" height="170" fill="url(#g)"/><circle cx="400" cy="40" r="70" fill="#fff" opacity=".18"/><circle cx="330" cy="150" r="50" fill="#fff" opacity=".12"/><text x="300" y="100" font-family="sans-serif" font-size="64" font-weight="900" font-style="italic" fill="#fff" opacity=".35">${label}</text></svg>`;
write("events/welcome.svg", banner("#2fd0bd", "#323b6e", "HELLO"));
write("events/writeup.svg", banner("#ff6b9d", "#4a3b8c", "NEW"));
console.log("Placeholder art written to public/assets");

// ---------- gacha cards (300 x 400) and banners (1200 x 450) ----------
const rarityPalette = {
  1: ["#8fa3c7", "#4a5a86"],
  2: ["#5ed6a1", "#2c7f8f"],
  3: ["#ff8fc0", "#7a4bd6"],
  4: ["#ffc94d", "#d6602a"],
};

// [file name, character, rarity]
const cardArt = [
  ["card_mika_greeting", "mika", 1], ["card_rin_corner", "rin", 1], ["card_hana_patrol", "hana", 1], ["card_kei_break", "kei", 1],
  ["card_sora_walk", "sora", 2], ["card_mika_afterschool", "mika", 2], ["card_kei_notes", "kei", 2],
  ["card_rin_tree", "rin", 3], ["card_hana_duty", "hana", 3], ["card_yuu_smile", "yuu", 3],
  ["card_mika_sunset", "mika", 4], ["card_sora_moon", "sora", 4],
];

function card(characterName, rarity, index) {
  const [top, bottom] = rarityPalette[rarity];
  const sparkles = Array.from({ length: 7 }, (_, i) => `<circle cx="${30 + ((i * 97 + index * 41) % 240)}" cy="${30 + ((i * 61 + index * 23) % 250)}" r="${2 + (i % 3)}" fill="#fff" opacity=".55"/>`).join("");
  const embeddedSprite = sprite(characters[characterName]).replace("<svg xmlns", '<svg x="40" y="40" width="220" height="330" xmlns');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs>
  <rect width="300" height="400" fill="url(#g)"/>
  <circle cx="150" cy="190" r="${96 + rarity * 8}" fill="#fff" opacity=".16"/>
  ${sparkles}
  ${embeddedSprite}
</svg>`;
}
cardArt.forEach(([fileName, characterName, rarity], index) => write(`cards/${fileName}.svg`, card(characterName, rarity, index)));

const gachaBanner = (colorA, colorB, title) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 450" preserveAspectRatio="xMidYMid slice">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${colorA}"/><stop offset="1" stop-color="${colorB}"/></linearGradient></defs>
  <rect width="1200" height="450" fill="url(#g)"/>
  ${Array.from({ length: 24 }, (_, i) => `<text x="${(i * 197) % 1180}" y="${40 + ((i * 83) % 380)}" font-size="${18 + (i % 4) * 10}" fill="#fff" opacity=".35">★</text>`).join("")}
  <text x="70" y="250" font-family="Trebuchet MS, sans-serif" font-size="84" font-weight="800" font-style="italic" fill="#fff">${title}</text>
</svg>`;
write("banners/banner_welcome.svg", gachaBanner("#ff6b9d", "#6b5bd6", "Welcome"));
write("banners/banner_moonlight.svg", gachaBanner("#4a5cd6", "#1b1f4e", "Moonlight"));
write("events/gacha.svg", gachaBanner("#4a5cd6", "#ff6b9d", "Gacha"));

for (const [fileName, colorA, colorB, title] of [
  ["writeup", "#2fd0bd", "#232a52", "CTF"],
  ["devlog", "#ff6b9d", "#323b6e", "DEV"],
  ["blog", "#ffc94d", "#d6602a", "BLOG"],
]) {
  write(`thumbnails/${fileName}.svg`, gachaBanner(colorA, colorB, title));
}
