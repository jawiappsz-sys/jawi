import { bukaTetamu } from "./uji-tetamu.mjs";
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome'})
const p=await b.newPage({viewport:{width:360,height:780},reducedMotion:'reduce'})
await bukaTetamu(p)
await p.goto(process.env.URL||'http://localhost:4612')
await p.waitForSelector('.readers')
await p.waitForTimeout(600)
const snap=async name=>{await p.waitForTimeout(450); await p.screenshot({path:'qa/'+name+'.png'})}
await snap('welcome-new')
await p.click('.avatars button')
await p.fill('input','Muhammad Afiq')
await p.click('.welcome .lime')
await p.waitForSelector('.hero')
assert.ok((await p.locator('.hero').evaluate(e=>getComputedStyle(e).backgroundImage)).includes('lelaki'))
await snap('hero-new')
for(const width of [320,375,430,768,1280]){
 await p.setViewportSize({width,height:800})
 assert.ok(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))
}
await p.setViewportSize({width:360,height:780})
await p.click('.kid')
await p.locator('.avatars button').nth(1).click()
await p.click('.primary')
await p.waitForSelector('.hero')
assert.ok((await p.locator('.hero').evaluate(e=>getComputedStyle(e).backgroundImage)).includes('hero.webp'))
await p.evaluate(()=>location.hash='pdf')
await snap('pdf-new')
await b.close()
