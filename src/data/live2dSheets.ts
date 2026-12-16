/**
 * Public preview sheets from skowt.cc's Project Sekai Character Sheets collection.
 * These are texture atlases, not complete Live2D runtime models or ready-to-use sprites.
 * The preview images remain hosted by pack.skowt.cc; source pages are linked per item.
 */
export interface Live2DSheet {
  id: string;
  name: string;
  outfit: string;
  group: string;
  image: string;
  localImage: string;
  source: string;
}

const pack = "https://pack.skowt.cc/asset/";
const source = "https://skowt.cc/a/";

export const live2DSheets: Live2DSheet[] = [
  { id: "miku", localImage: "assets/live2d-sheets/miku.webp", name: "Hatsune Miku", outfit: "Original / virtual singer", group: "Virtual Singers", image: `${pack}01983911-e719-7790-b8ec-372ee019c53d-preview.webp`, source: `${source}hPHEcCM7l` },
  { id: "rin", localImage: "assets/live2d-sheets/rin.webp", name: "Kagamine Rin", outfit: "Original / virtual singer", group: "Virtual Singers", image: `${pack}01983911-e80e-75ad-8361-341bf885e378-preview.webp`, source: `${source}Ajtg4LW13` },
  { id: "len", localImage: "assets/live2d-sheets/len.webp", name: "Kagamine Len", outfit: "Original / virtual singer", group: "Virtual Singers", image: `${pack}01983911-e906-716c-9aa5-8f8a34e3f659-preview.webp`, source: `${source}dIpo9ogBi` },
  { id: "luka", localImage: "assets/live2d-sheets/luka.webp", name: "Megurine Luka", outfit: "Original / virtual singer", group: "Virtual Singers", image: `${pack}01983911-e9fc-73a6-bb86-e1a9aa9a77b1-preview.webp`, source: `${source}voNktxTbP` },
  { id: "meiko", localImage: "assets/live2d-sheets/meiko.webp", name: "MEIKO", outfit: "Original / virtual singer", group: "Virtual Singers", image: `${pack}01983911-eaf0-70f7-a881-84b23b97db0b-preview.webp`, source: `${source}HbjE3pU4c` },
  { id: "kaito", localImage: "assets/live2d-sheets/kaito.webp", name: "KAITO", outfit: "Original / virtual singer", group: "Virtual Singers", image: `${pack}01983911-ebf3-779a-9d29-dffa120230f3-preview.webp`, source: `${source}SFV1GF2Tt` },
  { id: "an", localImage: "assets/live2d-sheets/an.webp", name: "Shiraishi An", outfit: "Vivid BAD SQUAD · YUME YUME JUMP!", group: "Vivid BAD SQUAD", image: `${pack}01983911-dbc8-7538-b076-972ee59a9471-preview.webp`, source: `${source}Ph5G2tvbi` },
  { id: "akito", localImage: "assets/live2d-sheets/akito.webp", name: "Shinonome Akito", outfit: "Vivid BAD SQUAD · unit", group: "Vivid BAD SQUAD", image: `${pack}01983911-dc95-7789-9dc2-ab7924c9fab5-preview.webp`, source: `${source}UfxVYiHDi` },
  { id: "toya", localImage: "assets/live2d-sheets/toya.webp", name: "Aoyagi Toya", outfit: "Vivid BAD SQUAD · unit", group: "Vivid BAD SQUAD", image: `${pack}01983911-dd77-7734-8a66-a994827437f7-preview.webp`, source: `${source}TxGM5RjVT` },
  { id: "mizuki", localImage: "assets/live2d-sheets/mizuki.webp", name: "Akiyama Mizuki", outfit: "25-ji, Nightcord de. · unit", group: "25-ji, Nightcord de.", image: `${pack}01983911-e5cf-73e8-a311-420fe1bdb35f-preview.webp`, source: `${source}d15pWsFX6` },
  { id: "rui", localImage: "assets/live2d-sheets/rui.webp", name: "Kamishiro Rui", outfit: "Wonderlands×Showtime · unit", group: "Wonderlands×Showtime", image: `${pack}01983911-e151-72af-ae3e-c9a7dc4a5f8f-preview.webp`, source: `${source}3bEZmUuzv` },
  { id: "tsukasa", localImage: "assets/live2d-sheets/tsukasa.webp", name: "Tenma Tsukasa", outfit: "Wonderlands×Showtime · unit", group: "Wonderlands×Showtime", image: `${pack}01983911-de99-71ad-9a2b-46b6cb560103-preview.webp`, source: `${source}PVZYg4UMF` },
  { id: "emu", localImage: "assets/live2d-sheets/emu.webp", name: "Otori Emu", outfit: "Wonderlands×Showtime · unit", group: "Wonderlands×Showtime", image: `${pack}01983911-df38-718f-82cc-9113a74dfffc-preview.webp`, source: `${source}t6AT6GkSx` },
  { id: "nene", localImage: "assets/live2d-sheets/nene.webp", name: "Kusanagi Nene", outfit: "Wonderlands×Showtime · school outfit", group: "Wonderlands×Showtime", image: `${pack}01983911-e006-7043-a0d3-9e80ae0201b8-preview.webp`, source: `${source}HfSIBUhvz` },
  { id: "kanade", localImage: "assets/live2d-sheets/kanade.webp", name: "Yoisaki Kanade", outfit: "25-ji, Nightcord de. · casual", group: "25-ji, Nightcord de.", image: `${pack}01983911-e179-7273-a322-1db58e1e65ee-preview.webp`, source: `${source}4pMcCGmc6` },
  { id: "mafuyu", localImage: "assets/live2d-sheets/mafuyu.webp", name: "Asahina Mafuyu", outfit: "25-ji, Nightcord de. · casual", group: "25-ji, Nightcord de.", image: `${pack}01983911-e327-756e-9823-6f5060eb7882-preview.webp`, source: `${source}kWwDiyPpU` },
  { id: "ena", localImage: "assets/live2d-sheets/ena.webp", name: "Shinonome Ena", outfit: "25-ji, Nightcord de. · casual", group: "25-ji, Nightcord de.", image: `${pack}01983911-e434-734a-b78d-7043945e24fa-preview.webp`, source: `${source}lDOaSUYKV` },
];
