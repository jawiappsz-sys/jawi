import sharp from "sharp";
import fs from "node:fs";
const files = [
  "tiger",
  ...[0, 1, 2, 3].flatMap((i) => ["pose" + i, "menu" + i, "a" + i]),
  ...Array.from({ length: 28 }, (_, i) => "ch" + (i + 1)),
];
const tiles = await Promise.all(
  files.map(async (f, i) => ({
    input: await sharp("public/" + f + ".webp")
      .resize(110)
      .png()
      .toBuffer(),
    left: (i % 7) * 120 + 5,
    top: Math.floor(i / 7) * 120 + 5,
  })),
);
await sharp({
  create: { width: 840, height: 720, channels: 3, background: "#eee0ff" },
})
  .composite(tiles)
  .png()
  .toFile("qa/gallery.png");
