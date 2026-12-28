import { bukaTetamu } from "./uji-tetamu.mjs";
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome'})
try{
for (const [width,height] of [[360,780],[320,568],[740,360]]){
 const p=await b.newPage({viewport:{width,height}})
 await bukaTetamu(p)
 await p.clock.install({time:new Date("2026-12-22T10:00:00Z")})
 await p.clock.pauseAt(new Date("2026-12-22T10:00:10Z"))
 await p.goto(process.env.URL||'http://localhost:4612',{waitUntil:'domcontentloaded'})
 await p.waitForSelector('.splash .brandMark',{timeout:4000})
 await p.locator('.splash img').evaluateAll(imgs=>Promise.all(imgs.map(x=>x.decode())))
 assert.ok(await p.evaluate(()=>document.querySelector('.splash b').getBoundingClientRect().bottom<=innerHeight &&document.querySelector('.splash .brandMark').getBoundingClientRect().top>=0))
 if(width===360){await p.clock.runFor(650);await p.screenshot({path:'qa/pembuka.png'})}
 await p.clock.resume()
 await p.waitForSelector('.readers')
 await p.getByRole('button',{name:'Cuba tanpa akaun'}).click()
 await p.fill('input','Aina')
 await p.locator('.avatars button').nth(2).click()
 await p.waitForSelector('.readers[src="/pose0.webp"]')
 assert.equal(await p.inputValue('input'),'Aina')
 if(width===360){await p.waitForTimeout(450);await p.screenshot({path:'qa/pilih-harimau.png'})}
 await p.locator('.avatars button').first().click()
 await p.waitForSelector('.readers[src="/bersama.webp"]')
 await p.close()
 console.log(width,height,'OK')
}
}finally{await b.close()}
