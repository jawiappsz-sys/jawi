import sharp from "sharp";
import fs from "node:fs";
fs.mkdirSync("png", { recursive: true });
for (let [id, key] of [
  ["43", "tiger"],
  ["c6", "hero"],
  ["da", "space"],
  ["83", "portrait"],
])
  fs.copyFileSync("art/" + id + ".png", "png/" + key + ".png");
for (let i = 0; i < 4; i++) {
  await sharp("art/6e.png")
    .extract({
      left: (i % 2) * 627,
      top: i > 1 ? 627 : 0,
      width: 627,
      height: 627,
    })
    .png()
    .toFile("png/menu" + i + ".png");
  await sharp("art/46.png")
    .extract({
      left: i % 2 ? 650 : 84,
      top: i > 1 ? 660 : 87,
      width: 510,
      height: 510,
    })
    .png()
    .toFile("png/a" + i + ".png");
  await sharp("art/6e.png")
    .extract({
      left: (i % 2) * 627,
      top: i > 1 ? 627 : 0,
      width: 627,
      height: 627,
    })
    .resize(350)
    .webp({ quality: 91 })
    .toFile("public/menu" + i + ".webp");
  await sharp("art/46.png")
    .extract({
      left: i % 2 ? 650 : 84,
      top: i > 1 ? 660 : 87,
      width: 510,
      height: 510,
    })
    .resize(240)
    .webp({ quality: 90 })
    .toFile("public/a" + i + ".webp");
}
await sharp("art/43.png")
  .resize(540)
  .webp({ quality: 90 })
  .toFile("public/tiger.webp");
await sharp("art/c6.png")
  .resize(1440)
  .webp({ quality: 90 })
  .toFile("public/hero.webp");
for (const s of [192, 512])
  await sharp("png/a2.png")
    .resize(s, s)
    .flatten({ background: "#763aea" })
    .png()
    .toFile("public/" + s + ".png");
await sharp("art/da.png")
  .resize(1400)
  .webp({ quality: 88 })
  .toFile("public/space.webp");
for (const [sheet, xs, ys] of [
  [
    "20",
    [
      [0, 106, 206, 315],
      [0, 104, 206, 315],
      [0, 104, 207, 315],
    ],
    [0, 107, 204, 315],
  ],
  [
    "13",
    [
      [0, 103, 209, 315],
      [0, 106, 204, 315],
      [0, 77, 151, 220, 315],
    ],
    [0, 108, 207, 315],
  ],
  [
    "6c",
    [
      [0, 108, 210, 315],
      [0, 102, 211, 315],
      [0, 98, 207, 315],
    ],
    [0, 107, 206, 315],
  ],
  [
    "09",
    [
      [0, 156, 315],
      [0, 156, 315],
    ],
    [0, 146, 315],
  ],
]) {
  let index = { 20: 1, 13: 10, "6c": 20, "09": 0 }[sheet];
  const img = sharp("art/" + sheet + ".png"),
    { width, height } = await img.metadata(),
    at = (n) =>
      Math.min(width, Math.round((Math.max(width, height) * n) / 315)),
    ay = (n) =>
      Math.min(height, Math.round((Math.max(width, height) * n) / 315));
  for (let y = 0; y < xs.length; y++)
    for (let x = 0; x < xs[y].length - 1; x++) {
      const left = at(xs[y][x]),
        top = ay(ys[y]);
      const buf = await img
        .clone()
        .extract({
          left,
          top,
          width: at(xs[y][x + 1]) - left,
          height: ay(ys[y + 1]) - top,
        })
        .png()
        .toBuffer();
      const out = (sheet === "09" ? "pose" : "ch") + index++;
      fs.writeFileSync("png/" + out + ".png", buf);
      await sharp(buf)
        .trim({ threshold: 35 })
        .resize(340, 340, { fit: "contain", background: "#0000" })
        .webp({ quality: 92 })
        .toFile("public/" + out + ".webp");
    }
}
await sharp("art/83.png")
  .resize(960)
  .webp({ quality: 89 })
  .toFile("public/portrait.webp");
