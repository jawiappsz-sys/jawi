import { bukaTetamu } from "./uji-tetamu.mjs";
import {chromium} from 'playwright'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const chapters=JSON.parse(fs.readFileSync('src/akhir.json','utf8'))
const b=await chromium.launch({channel:'chrome'})
try {
const p=await b.newPage({viewport:{width:320,height:740},reducedMotion:'reduce'})
p.setDefaultTimeout(5000)
await bukaTetamu(p)
await p.goto(process.env.URL||'http://localhost:4612')
await p.locator('.tetamu').click()
await p.fill('input','Aina')
await p.click('.welcome .lime')
await p.waitForSelector('.hero')
await p.keyboard.press('Escape')
let count=0
for(const c of chapters.slice(0,10)){
 const go=async hash=>await p.evaluate(h=>location.hash=h,hash)
 await go('bab/'+c.id)
 await p.waitForSelector('.story')
 await p.locator('.landscape img').evaluate(e=>e.decode())
 for(const btn of await p.locator('.objects button').all())await btn.click()
 if(c.id===15)await p.screenshot({path:'qa/bab-15.png'})
 for(let i=[4,3,4,4,4,4,4,4,4,5][c.id-12];i<c.sections.length;i++){
 const l=c.sections[i]
 await go('nota/'+c.id+'/'+i)
 await p.getByRole('heading',{name:l.title,exact:true}).waitFor()
 for(const [name,word] of l.examples.slice(0,6)){
 await p.waitForFunction(w=>document.querySelector('.jbox span')?.textContent===w,word)
 await p.locator('.illustration img').evaluateAll(els=>Promise.all(els.map(e=>e.decode())))
 const [overflow,lines,height]=await p.evaluate(()=>{let e=document.querySelector('.jbox span');return [document.documentElement.scrollWidth-innerWidth,e.offsetHeight/parseFloat(getComputedStyle(e).lineHeight),document.querySelector('.spell').offsetHeight]})
 assert.ok(overflow<=0,name)
 if(lines>1.4||height>240)console.log(name,lines,height)
 await p.click('[aria-label="Kad seterusnya"]')
 count++
 }
 }
}
console.log('Kad baharu',count)
}finally{await b.close()}
