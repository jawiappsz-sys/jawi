import {chromium} from 'playwright'
const b=await chromium.launch({channel:'chrome'}),p=await b.newPage({viewport:{width:390,height:844}})
p.on('pageerror',console.error);p.on('console',m=>{if(m.type()==='error')console.error(m.text())})
await p.addInitScript(()=>localStorage.setItem('jawiz.guest',JSON.stringify({profile:{name:'Aina'}})))
await p.goto('http://localhost:4612')
await p.waitForTimeout(1550)
for(const a of ['bab/1','nota/1/0','nota/5/1','nota/9/1','nota/2/2','bab/22','nota/11/5']){
 await p.evaluate(h=>location.hash=h,a)
 await p.waitForTimeout(a.startsWith('bab')?400:2200)
 await p.screenshot({path:'qa/view'+a.replaceAll('/','-')+'.png'})
}
await b.close()
