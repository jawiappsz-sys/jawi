// Pelayan kecil yang meniru peraturan _redirects Netlify
import http from "node:http";import fs from "node:fs";import path from "node:path";
const [root,port]=process.argv.slice(2);const T={html:"text/html",js:"text/javascript",css:"text/css",json:"application/json",webp:"image/webp",png:"image/png",jpg:"image/jpeg",pdf:"application/pdf",woff2:"font/woff2",webmanifest:"application/manifest+json",xml:"text/xml",txt:"text/plain"};
http.createServer((q,r)=>{let u=decodeURIComponent(new URL(q.url,"http://x").pathname);let f=path.join(root,u);let code=200;
 if(u.startsWith("/g/")&&u.endsWith("/"))f=path.join(f,"index.html");
 if(u!=="/"&&fs.existsSync(f+".html"))f+=".html"; // /privasi -> privasi.html, seperti Netlify
 if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){if(u==="/")f=path.join(root,"index.html");else if(/^\/(assets|montaj|bantuan|pdf|g|css|js|gambar)\//.test(u)){f=path.join(root,"404.html");code=404}else f=path.join(root,"index.html")}
 r.writeHead(code,{"Content-Type":T[f.split(".").pop()]||"application/octet-stream"});fs.createReadStream(f).pipe(r)}).listen(+port);
