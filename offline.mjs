import { chromium } from "playwright";
let b = await chromium.launch({ channel: "chrome" }),
  ctx = await b.newContext(),
  p = await ctx.newPage();
p.on("requestfailed", (r) => console.log(r.url(), r.failure()));
p.on("pageerror", (e) => console.log(e.message));
p.on("console", (m) => console.log(m.text()));
await p.goto("http://localhost:4612");
await p.evaluate(() => navigator.serviceWorker.ready);
await p.waitForSelector(".welcome");
await p.fill("input", "Aina");
await p.click(".lime");
await p.reload();
await p.waitForTimeout(1600);
console.log(
  await p.evaluate(async () => [
    !!navigator.serviceWorker.controller,
    await caches.keys(),
    !!(await caches.match("/index.html")),
  ]),
);
await ctx.setOffline(true);
await p.reload();
await p.waitForTimeout(2000);
console.log(p.url(), (await p.locator("body").innerText()).slice(0, 300));
await b.close();
