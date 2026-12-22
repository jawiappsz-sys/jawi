// Menjana gambar panduan (public/bantuan) dan kongsi.jpg daripada aplikasi sebenar.
import { chromium } from "playwright";import sharp from "sharp";import fs from "node:fs";
const base=process.env.URL||"http://localhost:4613";fs.mkdirSync("public/bantuan",{recursive:true});
const b=await chromium.launch({channel:"chrome"});
const seed=()=>{const d={profile:{name:"Aina"},last:{id:1,i:2,t:1},hari:{d:new Date().toLocaleDateString("sv"),streak:3,baca:true}};
 for(let c=1;c<=3;c++)for(let i=0;i<6;i++)d["baca"+c+"-"+i]=true;delete d["baca1-3"];delete d["baca1-4"];delete d["baca1-5"];
 const q=(id,hits,stars)=>({id,mode:"kuiz",hits,total:6,stars,tries:1,date:Date.now()});d.kuiz2=q(2,6,3);d.kuiz3=q(3,3,1);d.padan2={id:2,mode:"padan",hits:5,total:5,stars:3,tries:1,date:Date.now()};
 localStorage["jawiz.guest"]=JSON.stringify(d)};
const api="https://contoh.supabase.co",akaun=["masuk","nama","akaun"];
// Akaun contoh untuk gambar sahaja; tiada data sebenar digunakan
const sesi=()=>{const b=(o)=>btoa(JSON.stringify(o)).replace(/=/g,""),exp=Math.floor(Date.now()/1000)+36000;localStorage["sb-contoh-auth-token"]=JSON.stringify({access_token:[b({alg:"HS256"}),b({sub:"1",exp}),"x"].join("."),token_type:"bearer",expires_in:36000,expires_at:exp,refresh_token:"r",user:{id:"1",email:"aina@example.com",user_metadata:{full_name:"Aina"}}})};
const shots=[["utama","/"],["bab","/bab/1"],["nota","/bab/1/nota/1"],["main","/bab/1/main"],["kuiz","/bab/1/kuiz"],["pdf","/lembaran"],["hasil","/hasil"],["masuk","/"],["nama","/"],["akaun","/profil"]];
await Promise.all(shots.map(async([n,u])=>{const c=await b.newContext({viewport:{width:390,height:640},deviceScaleFactor:1.5,reducedMotion:"reduce",serviceWorkers:"block"});if(!akaun.includes(n))await c.addInitScript(seed);
 await c.route("**/config.js",r=>r.fulfill({contentType:"text/javascript",body:akaun.includes(n)?`window.JAWIZ_CONFIG={supabaseUrl:"${api}",supabaseKey:"x"}`:"window.JAWIZ_CONFIG={}"}));
 await c.route(api+"/**",r=>r.fulfill({headers:{"access-control-allow-origin":"*","access-control-allow-headers":"*"},contentType:"application/json",body:r.request().url().includes("settings")?'{"external":{"google":true}}':n==="akaun"&&r.request().url().includes("progress")?'[{"activity":"profile","value":{"name":"Aina","watak":1}}]':"[]"}));
 if(n==="nama"||n==="akaun")await c.addInitScript(sesi);const p=await c.newPage();
 await p.goto(base+u);await p.waitForSelector(n==="masuk"?".google":n==="nama"?".masuksebagai":"main");await p.waitForLoadState("networkidle");
 if(n==="akaun"){await p.getByText("Kemajuan disimpan dalam akaun").waitFor();await p.locator(".account").evaluate(e=>e.scrollIntoView({block:"center"}))}
 if(n==="masuk")await p.locator(".google").evaluate(e=>e.scrollIntoView({block:"center"}));
 if(n==="kuiz")await p.waitForSelector(".option");
 await p.waitForTimeout(500);await sharp(await p.screenshot()).webp({quality:76}).toFile("public/bantuan/"+n+".webp");await c.close()}));
await b.close();
await sharp("public/hero.webp").resize(1200,630,{fit:"cover",position:"right"}).composite([{input:await sharp("public/jawiz.webp").resize({width:430}).toBuffer(),left:50,top:150}]).jpeg({quality:82}).toFile("public/kongsi.jpg");
