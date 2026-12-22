// Menjana gambar panduan (public/bantuan) dan kongsi.jpg daripada aplikasi sebenar.
import { chromium } from "playwright";import sharp from "sharp";import fs from "node:fs";
const base=process.env.URL||"http://localhost:4613";fs.mkdirSync("public/bantuan",{recursive:true});
const b=await chromium.launch({channel:"chrome"});
const seed=()=>{const d={profile:{name:"Aina"},last:{id:1,i:2,t:1},hari:{d:new Date().toLocaleDateString("sv"),streak:3,baca:true}};
 for(let c=1;c<=3;c++)for(let i=0;i<6;i++)d["baca"+c+"-"+i]=true;delete d["baca1-3"];delete d["baca1-4"];delete d["baca1-5"];
 const q=(id,hits,stars)=>({id,mode:"kuiz",hits,total:6,stars,tries:1,date:Date.now()});d.kuiz2=q(2,6,3);d.kuiz3=q(3,3,1);d.padan2={id:2,mode:"padan",hits:5,total:5,stars:3,tries:1,date:Date.now()};
 localStorage["jawiz.guest"]=JSON.stringify(d)};
const shots=[["utama","/"],["bab","/bab/1"],["nota","/bab/1/nota/1"],["main","/bab/1/main"],["kuiz","/bab/1/kuiz"],["ibu","/ibu-bapa"],["pdf","/lembaran"],["hasil","/hasil"],["guru","/guru"],["kongsi","/bab/1"],["nama","/"]];
await Promise.all(shots.map(async([n,u])=>{const c=await b.newContext({viewport:{width:390,height:640},deviceScaleFactor:1.5,reducedMotion:"reduce"});if(n!=="nama")await c.addInitScript(seed);const p=await c.newPage();
 await p.goto(base+u);if(n==="nama"){await p.locator(".pilih button").nth(1).click();await p.fill("input","Aina");await p.evaluate(()=>document.activeElement.blur())}else await p.waitForSelector("main");await p.waitForLoadState("networkidle");
 if(n==="kongsi")await p.evaluate(()=>{const e=document.querySelector("[aria-label^=Kongsi]");e.style.boxShadow="0 0 0 5px #c3fa56,0 0 26px #c3fa56"});
 if(n==="kuiz")await p.waitForSelector(".option");
 await p.waitForTimeout(500);await sharp(await p.screenshot()).webp({quality:76}).toFile("public/bantuan/"+n+".webp");await c.close()}));
await b.close();
await sharp("public/hero.webp").resize(1200,630,{fit:"cover",position:"right"}).composite([{input:await sharp("public/jawiz.webp").resize({width:430}).toBuffer(),left:50,top:150}]).jpeg({quality:82}).toFile("public/kongsi.jpg");
