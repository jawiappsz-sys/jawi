import { chromium } from "playwright";
const b = await chromium.launch({ channel: "chrome" }),
  p = await b.newPage({ viewport: { width: 390, height: 844 } });
p.on("pageerror", console.error);
p.on("console", (m) => {
  if (m.type() === "error") console.error(m.text());
});
await p.goto("http://localhost:4612");
p.setDefaultTimeout(3200);
const ss = async (n) => {
  await p.waitForTimeout(360);
  await p.screenshot({ path: "qa/" + n + ".png" });
};
await ss("start");
await p.waitForSelector(".welcome");
await ss("welcome");
await p.fill("input", "Aina");
await p.click(".lime");
await ss("home");
for (let url of [
  "edu",
  "bab/1",
  "nota/1/0",
  "kuiz/9",
  "padan/22",
  "tekap/1",
  "main/2",
]) {
  await p.goto("http://localhost:4612/#" + url);
  await ss(url.split("/")[0]);
}
await p.setViewportSize({ width: 1170, height: 900 });
await p.goto("http://localhost:4612/#home");
await ss("desktop");
await b.close();
