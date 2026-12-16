import { describe, expect, it } from "vitest";
import { live2DSheets } from "./live2dSheets";

describe("Live2D reference sheets", () => {
  it("contains a unique set of source-linked texture previews", () => {
    expect(live2DSheets.length).toBeGreaterThanOrEqual(15);
    expect(new Set(live2DSheets.map((sheet) => sheet.id)).size).toBe(live2DSheets.length);
    for (const sheet of live2DSheets) {
      expect(sheet.image).toMatch(/^https:\/\/pack\.skowt\.cc\/asset\/.+-preview\.webp$/);
      expect(sheet.source).toMatch(/^https:\/\/skowt\.cc\/a\//);
      expect(sheet.localImage).toMatch(/^assets\/live2d-sheets\/.+\.webp$/);
    }
  });
});
