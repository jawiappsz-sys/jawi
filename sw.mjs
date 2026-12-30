import fs from "node:fs";
const files = fs
  .readdirSync("dist", { recursive: true })
  .filter(
    (f) =>
      fs.statSync("dist/" + f).isFile() &&
      !f.endsWith(".pdf") &&
      !f.endsWith(".woff") &&
      !["_headers", "_redirects", "netlify.toml", "BACA-SAYA.txt", "robots.txt", "sitemap.xml", "404.html", "privasi.html"].includes(f) && // tidak perlu disimpan; 404 membatalkan pemasangan
      f !== "sw.js" &&
      !f.startsWith("poster/") && !f.startsWith("video/") && // video memerlukan Internet, terlalu besar untuk disimpan semasa pemasangan
      !f.startsWith("suku/") && // sebutan disimpan apabila didengar
      !f.startsWith("g/"), // arked disimpan apabila dimainkan, bukan semasa pemasangan
  )
  .map((f) => "/" + f);
// Peta laman untuk enjin carian dan pautan yang dikongsi
const book = ["awal", "akhir"].flatMap((f) => JSON.parse(fs.readFileSync("src/" + f + ".json")));
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const site = "https://jawiz.netlify.app";
const pages = ["/", "/bab", "/permainan", "/lembaran", "/video", "/cerita", ...JSON.parse(fs.readFileSync("src/cerita.json")).map((x) => "/cerita/" + x.nama), "/panduan", "/privasi", ...["belajar", "akaun", "pasang", "soalan"].map((x) => "/panduan/" + x), ...book.map((b) => "/bab/" + b.id + "-" + slug(b.title))];
fs.writeFileSync(
  "dist/sitemap.xml",
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + pages.map((p) => "<url><loc>" + site + p + "</loc></url>").join("") + "</urlset>\n",
);
// Halaman utama dan config.js: rangkaian dahulu supaya versi baharu terus muncul.
// Aset lain: simpanan dahulu supaya pantas dan boleh digunakan di luar talian.
fs.writeFileSync(
  "dist/sw.js",
  `
const version='jawiz-${Date.now()}'
self.oninstall=e=>{self.skipWaiting();e.waitUntil(caches.open(version).then(c=>c.addAll(${JSON.stringify(files)}.map(u=>new Request(u,{cache:'reload'})))))}
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('jawiz-')&&k!==version).map(k=>caches.delete(k)))).then(()=>clients.claim()))
const keep=async(req,res)=>{if(res.ok&&res.status===200)await (await caches.open(version)).put(req,res.clone());return res}
const fresh=(req,name)=>{const net=fetch(req).then(r=>keep(name,r));return Promise.race([net,new Promise((_,no)=>setTimeout(no,3500))]).catch(async()=>await caches.match(name)||net)}
self.onfetch=e=>{
 const req=e.request,u=new URL(req.url)
 if(u.origin!==location.origin||req.method!=='GET'||u.pathname.startsWith('/.netlify'))return
 if(u.pathname.startsWith('/g/')){ // arked: kunci tanpa ?bab, boleh dimain semula di luar talian
 e.respondWith(caches.match(u.pathname,{ignoreVary:true}).then(hit=>hit||fetch(req).then(res=>keep(u.pathname,res))));return}
 if(u.pathname.startsWith('/video/'))return // video pengajaran: terus ke rangkaian
 if(u.pathname.startsWith('/privasi')||u.pathname.startsWith('/info'))return // halaman statik dan landing page, bukan sebahagian aplikasi
 if(req.mode==='navigate'&&!u.pathname.endsWith('.pdf')){if(!u.search)e.respondWith(fresh(req,'/index.html'));return}
 if(u.search)return
 if(u.pathname==='/config.js'){e.respondWith(fresh(req,'/config.js'));return}
 if(u.pathname.endsWith('.pdf')){
 e.respondWith(fetch(req).then(res=>keep(req,res)).catch(async()=>await caches.match(req,{ignoreVary:true})||new Response("Sambung ke Internet untuk memuat turun lembaran kali pertama.",{headers:{'Content-Type':'text/plain;charset=utf-8'}})))
 }else e.respondWith(caches.match(req,{ignoreVary:true}).then(hit=>hit||fetch(req).then(res=>u.pathname.startsWith('/suku/')?keep(req,res):res)))
}`,
);
